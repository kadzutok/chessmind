/**
 * Lichess Puzzles Importer for Supabase
 * 
 * 1. Download the database: https://database.lichess.org/lichess_db_puzzle.csv.zst
 * 2. Extract the .zst file using a tool like zstd, 7-zip or PeaZip.
 * 3. Place the extracted 'lichess_db_puzzle.csv' in this folder.
 * 4. Run `npm install csv-parser dotenv @supabase/supabase-js`
 * 5. Run `node import_lichess_puzzles.js`
 */

import fs from 'fs';
import csv from 'csv-parser';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use service role for inserts

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const CSV_FILE_PATH = './lichess_db_puzzle.csv';
const BATCH_SIZE = 1000; // Adjust based on your Supabase plan limits
const MAX_PUZZLES_TO_IMPORT = 10000; // Limit for initial testing

let batch = [];
let totalProcessed = 0;
let totalImported = 0;

async function insertBatch() {
  if (batch.length === 0) return;

  const { error } = await supabase
    .from('puzzles')
    .upsert(batch, { onConflict: 'puzzle_id' });

  if (error) {
    console.error('Error inserting batch:', error.message);
  } else {
    totalImported += batch.length;
    console.log(`Successfully imported ${totalImported} puzzles...`);
  }
  batch = [];
}

console.log('Starting Lichess Puzzle Import...');

// Expected CSV Columns: PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags
fs.createReadStream(CSV_FILE_PATH)
  .pipe(csv())
  .on('data', async (data) => {
    totalProcessed++;

    // Optional: Filter logic (e.g., only high quality or specific themes)
    const rating = parseInt(data.Rating, 10);
    const popularity = parseInt(data.Popularity, 10);
    
    if (rating >= 1000 && popularity > 80) {
      batch.push({
        puzzle_id: data.PuzzleId,
        fen: data.FEN,
        moves: data.Moves,
        rating: rating,
        rating_deviation: parseInt(data.RatingDeviation, 10),
        popularity: popularity,
        nb_plays: parseInt(data.NbPlays, 10),
        themes: data.Themes ? data.Themes.split(' ') : [],
        game_url: data.GameUrl,
        opening_tags: data.OpeningTags ? data.OpeningTags.split(' ') : []
      });

      if (batch.length >= BATCH_SIZE) {
        await insertBatch();
      }
    }

    // Stop early for testing
    if (totalImported >= MAX_PUZZLES_TO_IMPORT) {
      console.log(`Reached limit of ${MAX_PUZZLES_TO_IMPORT}. Stopping stream.`);
      process.exit(0);
    }
  })
  .on('end', async () => {
    if (batch.length > 0) {
      await insertBatch();
    }
    console.log(`Import complete! Processed ${totalProcessed} rows. Imported ${totalImported} puzzles.`);
  })
  .on('error', (error) => {
    console.error('Stream error:', error);
  });

/* 
SQL SCHEMA NEEDED IN SUPABASE:

CREATE TABLE public.puzzles (
  id uuid default gen_random_uuid() primary key,
  puzzle_id text unique not null,
  fen text not null,
  moves text not null,
  rating integer,
  rating_deviation integer,
  popularity integer,
  nb_plays integer,
  themes text[],
  game_url text,
  opening_tags text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

CREATE INDEX idx_puzzles_rating ON public.puzzles(rating);
CREATE INDEX idx_puzzles_themes ON public.puzzles USING gin(themes);
*/
