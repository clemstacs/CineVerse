<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WatchItem extends Model
{
    protected $fillable = ['user_id','film_id','film','status','rating','review'];
    protected $casts = ['film'=>'array'];
}
