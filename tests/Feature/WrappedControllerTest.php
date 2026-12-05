<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WrappedControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_renders_successfully(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page->component('home'));
    }

    public function test_generate_redirects_to_user_wrapped_page_for_valid_username(): void
    {
        $response = $this->post('/generate', [
            'username' => 'taylorotwell',
        ]);

        $response->assertRedirect('/u/taylorotwell');
    }

    public function test_generate_validates_empty_and_invalid_username(): void
    {
        $this->post('/generate', ['username' => ''])
            ->assertSessionHasErrors('username');

        $this->post('/generate', ['username' => '-invalid-'])
            ->assertSessionHasErrors('username');

        $this->post('/generate', ['username' => 'ada spasi'])
            ->assertSessionHasErrors('username');
    }

    public function test_show_renders_wrapped_data_for_valid_github_user(): void
    {
        Cache::flush();
        config(['services.github.token' => null]);

        Http::fake([
            'api.github.com/users/octocat' => Http::response([
                'login' => 'octocat',
                'name' => 'The Octocat',
                'avatar_url' => 'https://example.com/octocat.png',
                'public_repos' => 2,
                'followers' => 100,
                'html_url' => 'https://github.com/octocat',
            ], 200),
            'api.github.com/users/octocat/repos*' => Http::response([
                [
                    'name' => 'hello-world',
                    'full_name' => 'octocat/hello-world',
                    'description' => 'Sample repo',
                    'html_url' => 'https://github.com/octocat/hello-world',
                    'stargazers_count' => 10,
                    'forks_count' => 1,
                    'language' => 'PHP',
                    'fork' => false,
                ],
            ], 200),
            'api.github.com/users/octocat/events/public*' => Http::response([], 200),
        ]);

        $response = $this->get('/u/octocat');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('wrapped')
            ->where('username', 'octocat')
            ->where('error', null)
            ->where('wrapped.profile.username', 'octocat')
            ->where('wrapped.period', '90_days')
        );
    }

    public function test_show_returns_404_error_when_github_user_not_found(): void
    {
        Cache::flush();

        Http::fake([
            'api.github.com/users/user-nggak-ada-123' => Http::response(['message' => 'Not Found'], 404),
        ]);

        $response = $this->get('/u/user-nggak-ada-123');

        $response->assertStatus(404);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('wrapped')
            ->where('wrapped', null)
            ->where('error.type', 'not_found')
        );
    }

    public function test_show_returns_429_error_when_github_rate_limited(): void
    {
        Cache::flush();

        Http::fake([
            'api.github.com/users/octocat' => Http::response(['message' => 'API rate limit exceeded'], 403),
        ]);

        $response = $this->get('/u/octocat');

        $response->assertStatus(429);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('wrapped')
            ->where('wrapped', null)
            ->where('error.type', 'rate_limit')
        );
    }

    public function test_show_returns_422_error_for_invalid_username_format(): void
    {
        $response = $this->get('/u/-invalid-');

        $response->assertStatus(422);
        $response->assertSee('Gagal Memuat @-invalid- — GitHub Wrapped', false);
        $response->assertSee('noindex', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('wrapped')
            ->where('wrapped', null)
            ->where('error.type', 'invalid_username')
        );
    }

    public function test_show_includes_og_meta_tags_and_handles_empty_activity_user(): void
    {
        Cache::flush();
        config(['services.github.token' => null]);

        Http::fake([
            'api.github.com/users/quiet-dev' => Http::response([
                'login' => 'quiet-dev',
                'name' => 'Quiet Dev',
                'avatar_url' => 'https://example.com/quiet.png',
                'public_repos' => 0,
                'followers' => 0,
                'html_url' => 'https://github.com/quiet-dev',
            ], 200),
            'api.github.com/users/quiet-dev/repos*' => Http::response([], 200),
            'api.github.com/users/quiet-dev/events/public*' => Http::response([], 200),
        ]);

        $response = $this->get('/u/quiet-dev');

        $response->assertStatus(200);
        $response->assertSee('og:title', false);
        $response->assertSee('Quiet Dev (@quiet-dev) — GitHub Wrapped', false);
        $response->assertSee('https://example.com/quiet.png', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('wrapped')
            ->where('wrapped.contributions.total', 0)
            ->where('wrapped.top_repo', null)
            ->where('wrapped.persona.title', 'Penjelajah Baru')
        );
    }
}
