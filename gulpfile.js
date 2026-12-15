const { src, dest, series, parallel, watch } = require('gulp');
const fileInclude = require('gulp-file-include');
const sass = require('gulp-sass')(require('sass'));
const cssnano = require('gulp-cssnano');
const concat = require('gulp-concat');
const uglify = require('gulp-uglify');
const imagemin = require('gulp-imagemin');
const rename = require('gulp-rename');
const browserSync = require('browser-sync').create();

const paths = {
  html: 'src/*.html',
  htmlWatch: ['src/*.html', 'src/app/components/**/*.html'],
  scss: 'src/app/scss/main.scss',
  scssWatch: 'src/app/scss/**/*.scss',
  js: 'src/app/js/**/*.js',
  imgs: 'src/app/imgs/**/*',
  dist: 'dist',
};

// HTML with <include> support (header, about, jobs ...)
function html() {
  return src(paths.html)
    .pipe(fileInclude({ prefix: '@@', basepath: '@file' }))
    .pipe(dest(paths.dist))
    .pipe(browserSync.stream());
}

// SCSS -> single minified dist/css/index.min.css
function styles() {
  return src(paths.scss)
    .pipe(sass({ quietDeps: true, silenceDeprecations: ['import'] }).on('error', sass.logError))
    .pipe(cssnano())
    .pipe(rename('index.min.css'))
    .pipe(dest(`${paths.dist}/css`))
    .pipe(browserSync.stream());
}

// JS: concat + minify -> dist/js/index.min.js
function scripts() {
  return src(paths.js)
    .pipe(concat('index.min.js'))
    .pipe(uglify())
    .pipe(dest(`${paths.dist}/js`))
    .pipe(browserSync.stream());
}

function images() {
  return src(paths.imgs).pipe(imagemin()).pipe(dest(`${paths.dist}/imgs`));
}

function serve() {
  browserSync.init({ server: { baseDir: paths.dist }, notify: false });
  watch(paths.htmlWatch, html);
  watch(paths.scssWatch, styles);
  watch(paths.js, scripts);
  watch(paths.imgs, images);
}

const build = parallel(html, styles, scripts, images);

exports.html = html;
exports.styles = styles;
exports.scripts = scripts;
exports.images = images;
exports.build = build;
exports.default = series(build, serve);
