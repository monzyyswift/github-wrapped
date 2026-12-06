<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_health_endpoint_reports_database_status(): void
    {
        $response = $this->get('/health');

        $response->assertOk();
        $response->assertExactJson([
            'status' => 'ok',
            'database' => 'ok',
        ]);
    }
}
