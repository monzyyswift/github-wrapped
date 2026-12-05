<?php

namespace App\Services;

use App\Exceptions\GithubApiException;
use App\Models\WrappedSnapshot;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Fetches public GitHub data, computes Wrapped statistics, and caches results.
 */
class GithubService
{
    private const API_BASE = 'https://api.github.com';

    private const CACHE_TTL_SECONDS = 3600;

    private const TIMEZONE = 'Asia/Jakarta';

    /** @var array<string, string> */
    private const LANGUAGE_COLORS = [
        'TypeScript' => '#3178c6',
        'JavaScript' => '#f1e05a',
        'PHP' => '#4F5D95',
        'Python' => '#3572A5',
        'Go' => '#00ADD8',
        'Rust' => '#dea584',
        'Java' => '#b07219',
        'C#' => '#178600',
        'C++' => '#f34b7d',
        'C' => '#555555',
        'Ruby' => '#701516',
        'Swift' => '#F05138',
        'Kotlin' => '#A97BFF',
        'Dart' => '#00B4AB',
        'HTML' => '#e34c26',
        'CSS' => '#563d7c',
        'Vue' => '#41b883',
        'Shell' => '#89e051',
    ];

    /**
     * Get the complete GitHub Wrapped payload for a username.
     *
     * @throws GithubApiException
     */
    public function getWrapped(string $username, ?int $year = null): array
    {
        $cleanUsername = trim($username);
        $normalized = strtolower($cleanUsername);
        $targetYear = $year ?? (int) now(self::TIMEZONE)->format('Y');
        $cacheKey = "github_wrapped:{$normalized}:{$targetYear}";

        return Cache::remember($cacheKey, self::CACHE_TTL_SECONDS, function () use ($cleanUsername, $normalized, $targetYear): array {
            $snapshot = WrappedSnapshot::query()
                ->where('username', $normalized)
                ->where('year', $targetYear)
                ->where('fetched_at', '>=', now()->subSeconds(self::CACHE_TTL_SECONDS))
                ->first();

            if ($snapshot !== null) {
                return $snapshot->payload;
            }

            $profile = $this->fetchProfile($cleanUsername);
            $repos = $this->fetchRepositories($cleanUsername);
            if ($this->hasToken()) {
                $graphqlCollection = $this->fetchContributionsGraphQL($cleanUsername, $targetYear);
            } else {
                Log::info('GithubService: GITHUB_TOKEN is not configured; falling back to Events API (90_days).', [
                    'username' => $cleanUsername,
                    'year' => $targetYear,
                ]);
                $graphqlCollection = null;
            }
            $events = $graphqlCollection === null ? $this->fetchPublicEvents($cleanUsername) : [];

            $payload = $this->calculateStats($profile, $repos, $events, $targetYear, $graphqlCollection);

            WrappedSnapshot::updateOrCreate(
                ['username' => $normalized, 'year' => $targetYear],
                ['payload' => $payload, 'fetched_at' => now()],
            );

            return $payload;
        });
    }

    /**
     * Compute all Wrapped statistics from raw GitHub API responses.
     *
     * @param  array<string, mixed>  $profile
     * @param  array<int, array<string, mixed>>  $repos
     * @param  array<int, array<string, mixed>>  $events
     * @param  array<string, mixed>|null  $graphqlCollection
     * @return array<string, mixed>
     */
    public function calculateStats(
        array $profile,
        array $repos,
        array $events,
        int $year,
        ?array $graphqlCollection = null,
    ): array {
        $period = $graphqlCollection !== null ? 'year' : '90_days';
        $languages = $this->computeLanguages($repos);

        if ($graphqlCollection !== null) {
            $contributionStats = $this->computeContributionsFromGraphQL($graphqlCollection);
            $commitHours = $this->computeCommitHoursFromGraphQL($graphqlCollection);
            $streak = $this->computeStreakFromGraphQL($graphqlCollection);
            $activityByRepo = $this->extractRepoActivityFromGraphQL($graphqlCollection);
        } else {
            $yearEvents = $this->filterEventsForYear($events, $year);
            $contributionStats = $this->computeContributions($yearEvents);
            $commitHours = $this->computeCommitHours($yearEvents);
            $streak = $this->computeStreak($yearEvents);
            $activityByRepo = $this->extractRepoActivityFromEvents($yearEvents);
        }

        $contributionStats['period'] = $period;
        $commitHours['period'] = $period;
        $commitHours['timezone'] = self::TIMEZONE;
        $streak['period'] = $period;

        $topRepo = $this->computeTopRepo($repos, $activityByRepo);
        $persona = $this->determinePersona($contributionStats, $languages, $commitHours, $streak, $topRepo);

        return [
            'period' => $period,
            'profile' => [
                'username' => $profile['login'] ?? '',
                'name' => ($profile['name'] ?? null) ?: ($profile['login'] ?? ''),
                'avatar_url' => $profile['avatar_url'] ?? '',
                'bio' => $profile['bio'] ?? null,
                'public_repos' => (int) ($profile['public_repos'] ?? 0),
                'followers' => (int) ($profile['followers'] ?? 0),
                'html_url' => $profile['html_url'] ?? '',
                'year' => $year,
            ],
            'contributions' => $contributionStats,
            'languages' => $languages,
            'commit_hours' => $commitHours,
            'streak' => $streak,
            'top_repo' => $topRepo,
            'persona' => $persona,
            'generated_at' => now()->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     *
     * @throws GithubApiException
     */
    private function fetchProfile(string $username): array
    {
        $response = $this->sendGet("/users/{$username}", $username);

        return $response->json() ?? [];
    }

    /**
     * @return array<int, array<string, mixed>>
     *
     * @throws GithubApiException
     */
    private function fetchRepositories(string $username): array
    {
        $response = $this->sendGet("/users/{$username}/repos", $username, [
            'per_page' => 100,
            'sort' => 'updated',
            'type' => 'owner',
        ]);

        return $response->json() ?? [];
    }

    /**
     * @return array<int, array<string, mixed>>
     *
     * @throws GithubApiException
     */
    private function fetchPublicEvents(string $username): array
    {
        $allEvents = [];

        for ($page = 1; $page <= 3; $page++) {
            try {
                $response = $this->client()->get(self::API_BASE."/users/{$username}/events/public", [
                    'per_page' => 100,
                    'page' => $page,
                ]);
            } catch (ConnectionException) {
                if ($page === 1) {
                    throw GithubApiException::unavailable();
                }

                break;
            }

            if ($response->status() === 422) {
                break;
            }

            $this->throwIfError($response, $username);

            $pageEvents = $response->json() ?? [];
            if ($pageEvents === []) {
                break;
            }

            $allEvents = array_merge($allEvents, $pageEvents);

            if (count($pageEvents) < 100) {
                break;
            }
        }

        return $allEvents;
    }

    /**
     * @param  array<string, scalar>  $query
     *
     * @throws GithubApiException
     */
    private function sendGet(string $path, string $username, array $query = []): Response
    {
        try {
            $response = $this->client()->get(self::API_BASE.$path, $query);
        } catch (ConnectionException) {
            throw GithubApiException::unavailable();
        }

        $this->throwIfError($response, $username);

        return $response;
    }

    /**
     * @throws GithubApiException
     */
    private function throwIfError(Response $response, string $username): void
    {
        $status = $response->status();

        if ($status === 404) {
            throw GithubApiException::notFound($username);
        }

        if ($status === 403 || $status === 429) {
            throw GithubApiException::rateLimited();
        }

        if ($response->failed()) {
            throw GithubApiException::unavailable();
        }
    }

    private function hasToken(): bool
    {
        $token = config('services.github.token');

        return is_string($token) && trim($token) !== '';
    }

    /**
     * Fetch full-year contribution stats via GitHub GraphQL API.
     * Returns null when fallback to REST Events API should be used.
     *
     * @return array<string, mixed>|null
     *
     * @throws GithubApiException
     */
    private function fetchContributionsGraphQL(string $username, int $year): ?array
    {
        $from = CarbonImmutable::create($year, 1, 1, 0, 0, 0, self::TIMEZONE)->toIso8601String();
        $to = CarbonImmutable::create($year, 12, 31, 23, 59, 59, self::TIMEZONE)->toIso8601String();

        $query = <<<'GRAPHQL'
        query($login: String!, $from: DateTime!, $to: DateTime!) {
          user(login: $login) {
            contributionsCollection(from: $from, to: $to) {
              totalCommitContributions
              totalPullRequestContributions
              totalIssueContributions
              totalPullRequestReviewContributions
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                  }
                }
              }
              commitContributionsByRepository(maxRepositories: 25) {
                repository {
                  nameWithOwner
                }
                contributions(first: 100) {
                  nodes {
                    occurredAt
                    commitCount
                  }
                }
              }
            }
          }
        }
        GRAPHQL;

        try {
            $response = $this->client()->post(self::API_BASE.'/graphql', [
                'query' => $query,
                'variables' => [
                    'login' => $username,
                    'from' => $from,
                    'to' => $to,
                ],
            ]);
        } catch (ConnectionException $exception) {
            Log::warning('GithubService: GraphQL connection error; falling back to Events API.', [
                'username' => $username,
                'year' => $year,
                'error' => $exception->getMessage(),
            ]);

            return null;
        }

        if ($response->status() === 403 || $response->status() === 429) {
            throw GithubApiException::rateLimited();
        }

        if ($response->failed()) {
            Log::warning('GithubService: GraphQL HTTP error; falling back to Events API.', [
                'username' => $username,
                'year' => $year,
                'status' => $response->status(),
                'body' => $response->json('message') ?? $response->status(),
            ]);

            return null;
        }

        $body = $response->json() ?? [];
        $errors = $body['errors'] ?? [];
        if (is_array($errors) && $errors !== []) {
            foreach ($errors as $error) {
                if (($error['type'] ?? '') === 'NOT_FOUND') {
                    throw GithubApiException::notFound($username);
                }
            }

            Log::warning('GithubService: GraphQL returned errors; falling back to Events API.', [
                'username' => $username,
                'year' => $year,
                'errors' => $errors,
            ]);

            return null;
        }

        $collection = $body['data']['user']['contributionsCollection'] ?? null;
        if (! is_array($collection)) {
            Log::warning('GithubService: GraphQL missing contributionsCollection; falling back to Events API.', [
                'username' => $username,
                'year' => $year,
            ]);

            return null;
        }

        return $collection;
    }

    private function client(): PendingRequest
    {
        $headers = [
            'Accept' => 'application/vnd.github+json',
            'User-Agent' => 'github-wrapped-app',
            'X-GitHub-Api-Version' => '2022-11-28',
        ];

        $token = config('services.github.token');
        if (is_string($token) && trim($token) !== '') {
            $headers['Authorization'] = 'Bearer '.trim($token);
        }

        return Http::withHeaders($headers)->timeout(10);
    }

    /**
     * @param  array<int, array<string, mixed>>  $events
     * @return array<int, array<string, mixed>>
     */
    private function filterEventsForYear(array $events, int $year): array
    {
        return array_values(array_filter($events, function (array $event) use ($year): bool {
            $createdAt = $event['created_at'] ?? null;
            if (! is_string($createdAt) || $createdAt === '') {
                return false;
            }

            return (int) CarbonImmutable::parse($createdAt)->setTimezone(self::TIMEZONE)->format('Y') === $year;
        }));
    }

    /**
     * @param  array<int, array<string, mixed>>  $events
     * @return array<string, int>
     */
    private function computeContributions(array $events): array
    {
        $total = 0;
        $commits = 0;
        $pullRequests = 0;
        $issues = 0;
        $activeDates = [];

        foreach ($events as $event) {
            $type = $event['type'] ?? '';
            $createdAt = $event['created_at'] ?? null;
            if (is_string($createdAt) && $createdAt !== '') {
                $dateKey = CarbonImmutable::parse($createdAt)->setTimezone(self::TIMEZONE)->format('Y-m-d');
                $activeDates[$dateKey] = true;
            }

            if ($type === 'PushEvent') {
                $payload = $event['payload'] ?? [];
                $commitListCount = is_array($payload['commits'] ?? null) ? count($payload['commits']) : 0;
                $size = (int) ($payload['size'] ?? 0);
                $pushCommits = max($commitListCount, $size, 1);

                $commits += $pushCommits;
                $total += $pushCommits;
            } elseif ($type === 'PullRequestEvent') {
                $pullRequests++;
                $total++;
            } elseif ($type === 'IssuesEvent') {
                $issues++;
                $total++;
            } elseif (in_array($type, ['CreateEvent', 'PullRequestReviewEvent', 'IssueCommentEvent', 'ReleaseEvent'], true)) {
                $total++;
            }
        }

        return [
            'total' => $total,
            'commits' => $commits,
            'pull_requests' => $pullRequests,
            'issues' => $issues,
            'active_days' => count($activeDates),
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $repos
     * @return array<int, array<string, mixed>>
     */
    private function computeLanguages(array $repos): array
    {
        $nonForkRepos = array_values(array_filter($repos, fn (array $repo): bool => empty($repo['fork'])));
        $sourceRepos = $nonForkRepos !== [] ? $nonForkRepos : $repos;

        $counts = [];
        foreach ($sourceRepos as $repo) {
            $language = $repo['language'] ?? null;
            if (! is_string($language) || $language === '') {
                continue;
            }

            $counts[$language] = ($counts[$language] ?? 0) + 1;
        }

        if ($counts === []) {
            return [];
        }

        arsort($counts);
        $totalWithLanguage = array_sum($counts);
        $top = array_slice($counts, 0, 5, true);

        $result = [];
        foreach ($top as $name => $count) {
            $result[] = [
                'name' => $name,
                'count' => $count,
                'percentage' => (int) round(($count / $totalWithLanguage) * 100),
                'color' => self::LANGUAGE_COLORS[$name] ?? '#64748b',
            ];
        }

        return $result;
    }

    /**
     * @param  array<int, array<string, mixed>>  $events
     * @return array<string, mixed>
     */
    private function computeCommitHours(array $events): array
    {
        $hours = array_fill(0, 24, 0);

        foreach ($events as $event) {
            $createdAt = $event['created_at'] ?? null;
            if (! is_string($createdAt) || $createdAt === '') {
                continue;
            }

            $hour = (int) CarbonImmutable::parse($createdAt)->setTimezone(self::TIMEZONE)->format('G');
            $weight = 1;

            if (($event['type'] ?? '') === 'PushEvent') {
                $payload = $event['payload'] ?? [];
                $commitListCount = is_array($payload['commits'] ?? null) ? count($payload['commits']) : 0;
                $size = (int) ($payload['size'] ?? 0);
                $weight = max($commitListCount, $size, 1);
            }

            $hours[$hour] += $weight;
        }

        $maxCount = max($hours);
        $favoriteHour = $maxCount > 0 ? (int) array_search($maxCount, $hours, true) : null;

        return [
            'hours' => $hours,
            'favorite_hour' => $favoriteHour,
            'favorite_period' => $this->describeHourPeriod($favoriteHour),
        ];
    }

    /**
     * @param  array<string, mixed>  $collection
     * @return array<string, int>
     */
    private function computeContributionsFromGraphQL(array $collection): array
    {
        $activeDays = 0;
        $weeks = $collection['contributionCalendar']['weeks'] ?? [];

        foreach ($weeks as $week) {
            foreach ($week['contributionDays'] ?? [] as $day) {
                if ((int) ($day['contributionCount'] ?? 0) > 0) {
                    $activeDays++;
                }
            }
        }

        return [
            'total' => (int) ($collection['contributionCalendar']['totalContributions'] ?? 0),
            'commits' => (int) ($collection['totalCommitContributions'] ?? 0),
            'pull_requests' => (int) ($collection['totalPullRequestContributions'] ?? 0),
            'issues' => (int) ($collection['totalIssueContributions'] ?? 0),
            'active_days' => $activeDays,
        ];
    }

    /**
     * @param  array<string, mixed>  $collection
     * @return array<string, mixed>
     */
    private function computeCommitHoursFromGraphQL(array $collection): array
    {
        $hours = array_fill(0, 24, 0);

        foreach ($collection['commitContributionsByRepository'] ?? [] as $repoEntry) {
            foreach ($repoEntry['contributions']['nodes'] ?? [] as $node) {
                $occurredAt = $node['occurredAt'] ?? null;
                if (! is_string($occurredAt) || $occurredAt === '') {
                    continue;
                }

                $hour = (int) CarbonImmutable::parse($occurredAt)->setTimezone(self::TIMEZONE)->format('G');
                $weight = max((int) ($node['commitCount'] ?? 1), 1);
                $hours[$hour] += $weight;
            }
        }

        $maxCount = max($hours);
        $favoriteHour = $maxCount > 0 ? (int) array_search($maxCount, $hours, true) : null;

        return [
            'hours' => $hours,
            'favorite_hour' => $favoriteHour,
            'favorite_period' => $this->describeHourPeriod($favoriteHour),
        ];
    }

    /**
     * @param  array<string, mixed>  $collection
     * @return array<string, mixed>
     */
    private function computeStreakFromGraphQL(array $collection): array
    {
        $dates = [];

        foreach ($collection['contributionCalendar']['weeks'] ?? [] as $week) {
            foreach ($week['contributionDays'] ?? [] as $day) {
                $date = $day['date'] ?? null;
                if (is_string($date) && $date !== '' && (int) ($day['contributionCount'] ?? 0) > 0) {
                    $dates[$date] = true;
                }
            }
        }

        $sortedDates = array_keys($dates);
        sort($sortedDates);

        return $this->computeLongestStreakFromDates($sortedDates);
    }

    private function describeHourPeriod(?int $hour): string
    {
        if ($hour === null) {
            return 'Belum ada pola';
        }

        if ($hour < 5) {
            return 'Dini Hari';
        }

        if ($hour < 11) {
            return 'Pagi';
        }

        if ($hour < 15) {
            return 'Siang';
        }

        if ($hour < 19) {
            return 'Sore';
        }

        return 'Malam';
    }

    /**
     * @param  array<int, array<string, mixed>>  $events
     * @return array<string, mixed>
     */
    private function computeStreak(array $events): array
    {
        $dates = [];
        foreach ($events as $event) {
            $createdAt = $event['created_at'] ?? null;
            if (! is_string($createdAt) || $createdAt === '') {
                continue;
            }

            $date = CarbonImmutable::parse($createdAt)->setTimezone(self::TIMEZONE)->format('Y-m-d');
            $dates[$date] = true;
        }

        $sortedDates = array_keys($dates);
        sort($sortedDates);

        return $this->computeLongestStreakFromDates($sortedDates);
    }

    /**
     * @param  array<int, string>  $sortedDates
     * @return array<string, mixed>
     */
    private function computeLongestStreakFromDates(array $sortedDates): array
    {
        if ($sortedDates === []) {
            return [
                'longest_days' => 0,
                'longest_start' => null,
                'longest_end' => null,
            ];
        }

        $longest = 1;
        $longestStart = $sortedDates[0];
        $longestEnd = $sortedDates[0];

        $current = 1;
        $currentStart = $sortedDates[0];

        for ($i = 1, $total = count($sortedDates); $i < $total; $i++) {
            $prev = CarbonImmutable::createFromFormat('Y-m-d', $sortedDates[$i - 1], self::TIMEZONE);
            $curr = CarbonImmutable::createFromFormat('Y-m-d', $sortedDates[$i], self::TIMEZONE);

            if ($prev->addDay()->isSameDay($curr)) {
                $current++;
            } else {
                $current = 1;
                $currentStart = $sortedDates[$i];
            }

            if ($current > $longest) {
                $longest = $current;
                $longestStart = $currentStart;
                $longestEnd = $sortedDates[$i];
            }
        }

        return [
            'longest_days' => $longest,
            'longest_start' => $longestStart,
            'longest_end' => $longestEnd,
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $events
     * @return array<string, int>
     */
    private function extractRepoActivityFromEvents(array $events): array
    {
        $activityByRepo = [];

        foreach ($events as $event) {
            $repoName = $event['repo']['name'] ?? null;
            if (! is_string($repoName) || $repoName === '') {
                continue;
            }

            $weight = 1;
            if (($event['type'] ?? '') === 'PushEvent') {
                $payload = $event['payload'] ?? [];
                $commitListCount = is_array($payload['commits'] ?? null) ? count($payload['commits']) : 0;
                $size = (int) ($payload['size'] ?? 0);
                $weight = max($commitListCount, $size, 1);
            }

            $activityByRepo[$repoName] = ($activityByRepo[$repoName] ?? 0) + $weight;
        }

        return $activityByRepo;
    }

    /**
     * @param  array<string, mixed>  $collection
     * @return array<string, int>
     */
    private function extractRepoActivityFromGraphQL(array $collection): array
    {
        $activityByRepo = [];

        foreach ($collection['commitContributionsByRepository'] ?? [] as $repoEntry) {
            $repoName = $repoEntry['repository']['nameWithOwner'] ?? null;
            if (! is_string($repoName) || $repoName === '') {
                continue;
            }

            $total = 0;
            foreach ($repoEntry['contributions']['nodes'] ?? [] as $node) {
                $total += max((int) ($node['commitCount'] ?? 1), 1);
            }

            if ($total > 0) {
                $activityByRepo[$repoName] = $total;
            }
        }

        return $activityByRepo;
    }

    /**
     * @param  array<int, array<string, mixed>>  $repos
     * @param  array<string, int>  $activityByRepo
     * @return array<string, mixed>|null
     */
    private function computeTopRepo(array $repos, array $activityByRepo): ?array
    {
        if ($repos === []) {
            return null;
        }

        $nonForkRepos = array_values(array_filter($repos, fn (array $repo): bool => empty($repo['fork'])));
        $candidates = $nonForkRepos !== [] ? $nonForkRepos : $repos;

        $bestRepo = null;
        $bestScore = -1;

        foreach ($candidates as $repo) {
            $fullName = $repo['full_name'] ?? '';
            $stars = (int) ($repo['stargazers_count'] ?? 0);
            $forks = (int) ($repo['forks_count'] ?? 0);
            $activity = (int) ($activityByRepo[$fullName] ?? 0);

            $score = ($stars * 3) + ($forks * 2) + $activity;

            if ($score > $bestScore) {
                $bestScore = $score;
                $bestRepo = $repo;
            }
        }

        if ($bestRepo === null) {
            return null;
        }

        $bestFullName = $bestRepo['full_name'] ?? '';

        return [
            'name' => $bestRepo['name'] ?? '',
            'full_name' => $bestFullName,
            'description' => $bestRepo['description'] ?? null,
            'url' => $bestRepo['html_url'] ?? '',
            'stars' => (int) ($bestRepo['stargazers_count'] ?? 0),
            'forks' => (int) ($bestRepo['forks_count'] ?? 0),
            'language' => $bestRepo['language'] ?? null,
            'recent_activity' => (int) ($activityByRepo[$bestFullName] ?? 0),
        ];
    }

    /**
     * @param  array<string, int>  $contributions
     * @param  array<int, array<string, mixed>>  $languages
     * @param  array<string, mixed>  $commitHours
     * @param  array<string, mixed>  $streak
     * @param  array<string, mixed>|null  $topRepo
     * @return array<string, string>
     */
    private function determinePersona(
        array $contributions,
        array $languages,
        array $commitHours,
        array $streak,
        ?array $topRepo,
    ): array {
        $total = $contributions['total'];
        $favoriteHour = $commitHours['favorite_hour'];
        $longestStreak = (int) $streak['longest_days'];
        $stars = (int) ($topRepo['stars'] ?? 0);

        if ($total === 0 && $topRepo === null) {
            return [
                'title' => 'Penjelajah Baru',
                'tagline' => 'Baru mulai menyiapkan markas di GitHub — tahun depan siap ngebut!',
                'badge' => '🌱',
            ];
        }

        if ($favoriteHour !== null && ($favoriteHour >= 22 || $favoriteHour < 5)) {
            return [
                'title' => 'Burung Hantu Kode',
                'tagline' => 'Saat orang lain sudah tidur nyenyak, kamu malah paling produktif depan editor.',
                'badge' => '🦉',
            ];
        }

        if ($favoriteHour !== null && $favoriteHour >= 5 && $favoriteHour <= 8) {
            return [
                'title' => 'Arsitek Fajar',
                'tagline' => 'Kopi belum dingin, commit pagi sudah mendarat duluan di repo.',
                'badge' => '🌅',
            ];
        }

        if ($longestStreak >= 7) {
            return [
                'title' => 'Pejuang Konsisten',
                'tagline' => 'Hari demi hari terus jalan tanpa putus — ritme ngodingmu susah ditandingi.',
                'badge' => '🔥',
            ];
        }

        if ($stars >= 50) {
            return [
                'title' => 'Magnet Bintang',
                'tagline' => 'Karyamu bukan cuma jalan di lokal, tapi juga bikin banyak developer mampir kasih star.',
                'badge' => '⭐',
            ];
        }

        if (count($languages) >= 4) {
            return [
                'title' => 'Penjelajah Poliglot',
                'tagline' => 'Pindah bahasa pemrograman semudah ganti tab browser, semuanya dilibas!',
                'badge' => '🎨',
            ];
        }

        return [
            'title' => 'Builder Andal',
            'tagline' => 'Tenang, fokus, dan terus bikin proyek nyata yang bikin GitHub-mu hidup.',
            'badge' => '🚀',
        ];
    }
}
