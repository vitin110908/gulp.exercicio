
'use strict';

const gulp        = require('gulp');
const sass        = require('gulp-sass')(require('sass'));
const uglify      = require('gulp-uglify');
const imagemin    = require('gulp-imagemin');
const mozjpeg     = require('imagemin-mozjpeg');
const pngquant    = require('imagemin-pngquant');

// Corrige compatibilidade com módulos ESM
const mozjpegFn = mozjpeg.default || mozjpeg;
const pngquantFn = pngquant.default || pngquant;

// ─── Caminhos ────────────────────────────────────────────────────────────────

const paths = {
  scss: {
    src:  'src/scss/**/*.scss',
    dest: 'dist/css'
  },
  js: {
    src:  'src/js/**/*.js',
    dest: 'dist/js'
  },
  images: {
    src:  'src/images/**/*.{jpg,jpeg,png,gif,svg,webp}',
    dest: 'dist/images'
  }
};

// ─── Tarefa: Compilação do SASS ───────────────────────────────────────────────

function compileSass() {
  return gulp
    .src(paths.scss.src, { sourcemaps: true })
    .pipe(
      sass({
        outputStyle: 'compressed',  // Saída minificada
        errLogToConsole: true
      }).on('error', sass.logError)
    )
    .pipe(gulp.dest(paths.scss.dest, { sourcemaps: '.' }));
}

// ─── Tarefa: Compressão de Imagens ───────────────────────────────────────────

function compressImages() {
  return gulp
    .src(paths.images.src, { encoding: false })
    .pipe(
      imagemin([
        // JPEG – qualidade 75 (balanço qualidade × tamanho)
        mozjpegFn({ quality: 75, progressive: true }),
        // PNG  – paleta de 256 cores com compressão máxima
        pngquantFn({ quality: [0.65, 0.80], speed: 1 }),
        // GIF
        imagemin.gifsicle({ interlaced: true }),
        // SVG
        imagemin.svgo({
          plugins: [
            { name: 'removeViewBox', active: false },
            { name: 'cleanupIDs',    active: false }
          ]
        })
      ], { verbose: true })
    )
    .pipe(gulp.dest(paths.images.dest));
}

// ─── Tarefa: Compressão de JavaScript ────────────────────────────────────────

function compressScripts() {
  return gulp
    .src(paths.js.src, { sourcemaps: true })
    .pipe(
      uglify({
        compress: {
          drop_console: false,   // Mude para true em produção para remover console.log
          passes: 2              // Duas passagens para melhor compressão
        },
        mangle: true            // Ofusca nomes de variáveis
      })
    )
    .pipe(gulp.dest(paths.js.dest, { sourcemaps: '.' }));
}

// ─── Tarefa: Watch ───────────────────────────────────────────────────────────

function watch() {
  gulp.watch(paths.scss.src,   compileSass);
  gulp.watch(paths.js.src,     compressScripts);
  gulp.watch(paths.images.src, compressImages);
}

// ─── Exportações ─────────────────────────────────────────────────────────────

exports.sass    = compileSass;
exports.images  = compressImages;
exports.scripts = compressScripts;
exports.watch   = watch;

// Tarefa padrão: executa tudo em paralelo e depois inicia o watch
exports.default = gulp.series(
  gulp.parallel(compileSass, compressImages, compressScripts),
  watch
);
