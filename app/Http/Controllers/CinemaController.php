<?php
namespace App\Http\Controllers;

use App\Models\WatchItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CinemaController extends Controller
{
    private function catalog(): array
    {
        // The archive changes slowly. Avoid repeated external calls during browsing.
        return Cache::remember('cineverse.films.v1', now()->addHour(), function () {
            $archive = json_decode(file_get_contents(resource_path('cinema.json')), true);
            $keys = array_keys($archive[0]);
            try {
                $data = Http::timeout(5)->get('https://ghibliapi.vercel.app/films')->throw()->json();
                $films = collect($data)->filter(function ($row) use ($keys) {
                    if (!is_array($row) || array_diff($keys, array_keys($row))) return false;
                    foreach ($keys as $key) {
                        if (!is_scalar($row[$key])) return false;
                    }
                    return Str::isUuid($row['id']) && is_string($row['title']) && trim($row['title'])
                        && is_numeric($row['release_date']);
                })->map(fn($row) => array_intersect_key($row, $archive[0]))
                  ->unique('id')->sortBy('release_date')->values();
                if ($films->count() < 3) throw new \UnexpectedValueException('Incomplete film catalog');
                return ['films'=>$films->all(), 'offline'=>false];
            } catch (\Throwable $e) {
                report($e);
                return ['films'=>$archive, 'offline'=>true];
            }
        });
    }

    public function index(Request $request)
    {
        return Inertia::render('welcome', [
            ...$this->catalog(),
            'library'=>$request->routeIs('cinema.list'),
            'items'=>$request->user() ? WatchItem::where('user_id',auth()->id())->latest('id')->get() : [],
        ]);
    }

    private function fields(Request $request): array
    {
        return $request->validate([
            'status'=>'required|in:Plan to watch,Watching,Watched',
            'rating'=>'nullable|integer|min:1|max:5',
            'review'=>'nullable|string|max:1000',
        ]);
    }

    public function store(Request $request)
    {
        $fields = $this->fields($request);
        $id = $request->validate(['film_id'=>'required|uuid'])['film_id'];
        $film = collect($this->catalog()['films'])->firstWhere('id',$id);
        if (!$film) return back()->withErrors(['film_id'=>'Film unavailable. Refresh the catalog.']);
        WatchItem::firstOrCreate(['user_id'=>auth()->id(),'film_id'=>$id],['film'=>$film,...$fields]);
        return back();
    }

    public function update(Request $request, WatchItem $item)
    {
        abort_unless((int)$item->user_id === (int)auth()->id(),403);
        $item->update($this->fields($request));
        return back();
    }

    public function destroy(WatchItem $item)
    {
        abort_unless((int)$item->user_id === (int)auth()->id(),403);
        $item->delete();
        return back();
    }
}
