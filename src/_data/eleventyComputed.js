module.exports = {
  // Two front matter flags keep a page out of every collection, so it
  // disappears from the card grids, the RSS feed and the featured sections on
  // the home page:
  //   `hidden: true`   - the page isn't built at all, so direct links 404.
  //   `unlisted: true` - the page is still built, so a direct link works.
  // If both are set, `hidden` wins.
  permalink: (data) => (data.hidden === true ? false : data.permalink),
  eleventyExcludeFromCollections: (data) =>
    data.hidden === true || data.unlisted === true
      ? true
      : data.eleventyExcludeFromCollections,
};
