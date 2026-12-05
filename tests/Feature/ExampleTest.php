<?php

namespace Tests\Feature;

use Tests\Support\InMemoryFirebaseDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        InMemoryFirebaseDatabase::bind($this->app);

        $response = $this->get('/');

        $response->assertStatus(200);
    }
}
