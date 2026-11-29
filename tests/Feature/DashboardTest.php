<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public static function pages(): array
    {
        return [
            'overview' => ['/dashboard', 'overview'],
            'wealth' => ['/wealth', 'wealth'],
            'cards' => ['/cards', 'cards'],
            'tools' => ['/tools', 'tools'],
        ];
    }

    #[DataProvider('pages')]
    public function test_guests_are_redirected_to_the_login_page(string $url): void
    {
        $this->get($url)->assertRedirect('/login');
    }

    #[DataProvider('pages')]
    public function test_authenticated_users_can_visit_each_tab(string $url, string $component): void
    {
        $this->actingAs(User::factory()->create());

        $this->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page->component($component));
    }

    public function test_guests_cannot_call_mutating_endpoints(): void
    {
        $this->post('/transactions', [])->assertRedirect('/login');
        $this->post('/transfers', [])->assertRedirect('/login');
        $this->get('/transactions/export')->assertRedirect('/login');
    }

    public function test_new_users_get_an_account_number_and_default_card(): void
    {
        $user = User::factory()->create();

        $this->assertMatchesRegularExpression('/^\d{12}$/', $user->account_number);
        $this->assertSame('MAD', $user->currency);
        $this->assertTrue($user->cards()->first()->is_default);
    }
}
