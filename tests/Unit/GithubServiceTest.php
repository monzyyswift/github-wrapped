<?php

namespace Tests\Unit;

use App\Exceptions\GithubApiException;
use App\Models\WrappedSnapshot;
use App\Services\GithubService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GithubServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_calculate_stats_computes_all_wrapped_metrics(): void
    {
        $service = new GithubService;

        $profile = [
            'login' => 'budi-dev',
            'name' => 'Budi Santoso',
            'avatar_url' => 'https://example.com/avatar.png',
            'bio' => 'Suka ngoding Laravel dan TypeScript',
            'public_repos' => 12,
            'followers' => 45,
            'html_url' => 'https://github.com/budi-dev',
        ];

        $repos = [
            [
                'name' => 'awesome-app',
                'full_name' => 'budi-dev/awesome-app',
                'description' => 'Aplikasi keren',
                'html_url' => 'https://github.com/budi-dev/awesome-app',
                'stargazers_count' => 80,
                'forks_count' => 10,
                'language' => 'TypeScript',
                'fork' => false,
            ],
            [
                'name' => 'api-backend',
                'full_name' => 'budi-dev/api-backend',
                'description' => 'Backend Laravel',
                'html_url' => 'https://github.com/budi-dev/api-backend',
                'stargazers_count' => 15,
                'forks_count' => 2,
                'language' => 'PHP',
                'fork' => false,
            ],
            [
                'name' => 'ts-utils',
                'full_name' => 'budi-dev/ts-utils',
                'description' => null,
                'html_url' => 'https://github.com/budi-dev/ts-utils',
                'stargazers_count' => 5,
                'forks_count' => 0,
                'language' => 'TypeScript',
                'fork' => false,
            ],
            [
                'name' => 'forked-lib',
                'full_name' => 'budi-dev/forked-lib',
                'description' => 'Fork',
                'html_url' => 'https://github.com/budi-dev/forked-lib',
                'stargazers_count' => 500,
                'forks_count' => 100,
                'language' => 'Python',
                'fork' => true,
            ],
        ];

        // 2026-05-01T16:30:00Z = 2026-05-01 23:30 WIB (jam 23)
        // 2026-05-02T16:15:00Z = 2026-05-02 23:15 WIB (jam 23)
        // 2026-05-03T16:45:00Z = 2026-05-03 23:45 WIB (jam 23)
        // 2026-05-05T03:00:00Z = 2026-05-05 10:00 WIB (jam 10)
        $events = [
            [
                'type' => 'PushEvent',
                'created_at' => '2026-05-01T16:30:00Z',
                'repo' => ['name' => 'budi-dev/awesome-app'],
                'payload' => ['size' => 3, 'commits' => [['sha' => '1'], ['sha' => '2'], ['sha' => '3']]],
            ],
            [
                'type' => 'PushEvent',
                'created_at' => '2026-05-02T16:15:00Z',
                'repo' => ['name' => 'budi-dev/awesome-app'],
                'payload' => ['size' => 2, 'commits' => [['sha' => '4'], ['sha' => '5']]],
            ],
            [
                'type' => 'PullRequestEvent',
                'created_at' => '2026-05-03T16:45:00Z',
                'repo' => ['name' => 'budi-dev/api-backend'],
                'payload' => ['action' => 'opened'],
            ],
            [
                'type' => 'IssuesEvent',
                'created_at' => '2026-05-05T03:00:00Z',
                'repo' => ['name' => 'budi-dev/api-backend'],
                'payload' => ['action' => 'opened'],
            ],
        ];

        $stats = $service->calculateStats($profile, $repos, $events, 2026);

        $this->assertSame('budi-dev', $stats['profile']['username']);
        $this->assertSame('Budi Santoso', $stats['profile']['name']);
        $this->assertSame(2026, $stats['profile']['year']);

        $this->assertSame(7, $stats['contributions']['total']);
        $this->assertSame(5, $stats['contributions']['commits']);
        $this->assertSame(1, $stats['contributions']['pull_requests']);
        $this->assertSame(1, $stats['contributions']['issues']);
        $this->assertSame(4, $stats['contributions']['active_days']);

        // Non-fork repos: 2 TypeScript (67%), 1 PHP (33%)
        $this->assertCount(2, $stats['languages']);
        $this->assertSame('TypeScript', $stats['languages'][0]['name']);
        $this->assertSame(67, $stats['languages'][0]['percentage']);

        // Jam favorit: 23 WIB
        $this->assertSame(23, $stats['commit_hours']['favorite_hour']);
        $this->assertSame('Malam', $stats['commit_hours']['favorite_period']);

        // Streak terpanjang: 2026-05-01 s/d 2026-05-03 (3 hari)
        $this->assertSame(3, $stats['streak']['longest_days']);
        $this->assertSame('2026-05-01', $stats['streak']['longest_start']);
        $this->assertSame('2026-05-03', $stats['streak']['longest_end']);

        // Top repo: awesome-app (bukan forked-lib)
        $this->assertSame('awesome-app', $stats['top_repo']['name']);
        $this->assertSame(80, $stats['top_repo']['stars']);

        // Jam 23 -> Burung Hantu Kode
        $this->assertSame('Burung Hantu Kode', $stats['persona']['title']);
    }

    public function test_get_wrapped_caches_and_stores_snapshot_in_database(): void
    {
        Cache::flush();

        Http::fake([
            'api.github.com/users/octocat' => Http::response([
                'login' => 'octocat',
                'name' => 'The Octocat',
                'avatar_url' => 'https://example.com/octocat.png',
                'public_repos' => 1,
                'followers' => 100,
                'html_url' => 'https://github.com/octocat',
            ], 200),
            'api.github.com/users/octocat/repos*' => Http::response([
                [
                    'name' => 'hello-world',
                    'full_name' => 'octocat/hello-world',
                    'description' => 'First repo',
                    'html_url' => 'https://github.com/octocat/hello-world',
                    'stargazers_count' => 10,
                    'forks_count' => 2,
                    'language' => 'PHP',
                    'fork' => false,
                ],
            ], 200),
            'api.github.com/users/octocat/events/public*' => Http::response([], 200),
        ]);

        $service = new GithubService;
        $first = $service->getWrapped('octocat', 2026);
        $second = $service->getWrapped('octocat', 2026);

        $this->assertSame($first['profile']['username'], $second['profile']['username']);
        Http::assertSentCount(3);

        $this->assertDatabaseHas('wrapped_snapshots', [
            'username' => 'octocat',
            'year' => 2026,
        ]);
        $this->assertSame(1, WrappedSnapshot::count());
    }

    public function test_get_wrapped_throws_not_found_exception_on_404(): void
    {
        Cache::flush();

        Http::fake([
            'api.github.com/users/tidak-ada-xyz' => Http::response(['message' => 'Not Found'], 404),
        ]);

        $this->expectException(GithubApiException::class);
        $this->expectExceptionCode(404);

        (new GithubService)->getWrapped('tidak-ada-xyz', 2026);
    }

    public function test_get_wrapped_throws_rate_limit_exception_on_403(): void
    {
        Cache::flush();

        Http::fake([
            'api.github.com/users/octocat' => Http::response(['message' => 'API rate limit exceeded'], 403),
        ]);

        $this->expectException(GithubApiException::class);
        $this->expectExceptionCode(429);

        (new GithubService)->getWrapped('octocat', 2026);
    }

    public function test_calculate_stats_handles_empty_repos_and_events(): void
    {
        $service = new GithubService;

        $stats = $service->calculateStats(
            ['login' => 'newbie', 'name' => null, 'avatar_url' => ''],
            [],
            [],
            2026,
        );

        $this->assertSame(0, $stats['contributions']['total']);
        $this->assertSame([], $stats['languages']);
        $this->assertNull($stats['commit_hours']['favorite_hour']);
        $this->assertSame(0, $stats['streak']['longest_days']);
        $this->assertNull($stats['top_repo']);
        $this->assertSame('Penjelajah Baru', $stats['persona']['title']);
    }
}
