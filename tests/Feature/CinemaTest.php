<?php
namespace Tests\Feature;
use App\Models\User;
use App\Models\WatchItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CinemaTest extends TestCase {
    use RefreshDatabase;
    public function test_catalog_and_private_watchlist(): void {
        Http::fake(['*'=>Http::response([],503)]);
        $this->get('/')->assertOk()->assertSee('Spirited Away');
        $a=User::factory()->create();
        $data=['film_id'=>json_decode(file_get_contents(resource_path('cinema.json')),true)[0]['id'],'status'=>'Watching','rating'=>4,'review'=>'private test'];
        $this->actingAs($a)->post('/watchlist',$data)->assertRedirect();
        $path='/watchlist/'.WatchItem::firstOrFail()->id;
        $this->get('/watchlist')->assertSee('private test');
        $this->actingAs(User::factory()->create())->get('/watchlist')->assertDontSee('private test');
        $this->put($path,$data)->assertForbidden();
        $this->delete($path)->assertForbidden();
        $data['rating']=6;
        $this->actingAs($a)->put($path,$data)->assertSessionHasErrors('rating');
        $data['rating']=5;
        $this->put($path,$data)->assertRedirect();
        $this->assertDatabaseHas('watch_items',['rating'=>5]);
        $this->delete($path)->assertRedirect();
        $this->assertDatabaseCount('watch_items',0);
        Http::assertSentCount(1);
    }
}
