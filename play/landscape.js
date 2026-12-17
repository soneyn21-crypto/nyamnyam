// A rotated viewport keeps viewport units, modal dialogs and touch hit testing in sync.
if (self === top && innerHeight > innerWidth) {
  location.replace('wide.html' + location.search + location.hash);
}
