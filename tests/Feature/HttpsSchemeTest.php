<?php

namespace Tests\Feature;

use App\Providers\AppServiceProvider;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class HttpsSchemeTest extends TestCase
{
    public function test_forwarded_https_proto_is_trusted_by_proxy_configuration(): void
    {
        $this->get('/', ['X-Forwarded-Proto' => 'https'])->assertOk();

        $this->assertTrue(request()->isSecure());
    }

    public function test_production_forces_generated_urls_to_https(): void
    {
        $this->app['env'] = 'production';

        (new AppServiceProvider($this->app))->boot();

        try {
            $this->assertStringStartsWith('https://', URL::to('/'));
        } finally {
            URL::forceScheme(null);
        }
    }
}
