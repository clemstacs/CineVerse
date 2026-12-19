<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('watch_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->uuid('film_id');
            $table->json('film');
            $table->string('status');
            $table->smallInteger('rating')->nullable();
            $table->text('review')->nullable();
            $table->timestamps();
            $table->unique(['user_id','film_id']);
        });
    }
    public function down(): void { Schema::dropIfExists('watch_items'); }
};
