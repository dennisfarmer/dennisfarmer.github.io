const markdownItKatex = require("@vscode/markdown-it-katex").default;
const markdownIt = require("markdown-it");

//export default function(eleventyConfig) {
module.exports = function(eleventyConfig) {
  const md = markdownIt({ html: true, linkify: true })
    .use(markdownItKatex);
  eleventyConfig.setLibrary("md", md);

  eleventyConfig.addPassthroughCopy({ "src/style.css": "css/style.css" });
  eleventyConfig.addPassthroughCopy({ "src/fonts": "css/fonts" });
  eleventyConfig.addPassthroughCopy({ "src/favicon.ico": "favicon.ico" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy({ "public/images": "images" });
  eleventyConfig.addPassthroughCopy({ "public/videos": "videos" });
  eleventyConfig.addPassthroughCopy({ "public/audios": "audios" });
  eleventyConfig.addPassthroughCopy({ "public/music": "music" });
  eleventyConfig.addPassthroughCopy({ "public/scores": "scores" });
  eleventyConfig.addPassthroughCopy({ "public/webamp": "webamp" });
  eleventyConfig.addPassthroughCopy({ "public/presentations": "presentations" });
  eleventyConfig.addPassthroughCopy({ "public/dennis_farmer_resume.pdf": "dennis_farmer_resume.pdf" });
  eleventyConfig.addPassthroughCopy({ "public/dennis_farmer_music_resume.pdf": "dennis_farmer_music_resume.pdf" });
  eleventyConfig.addPassthroughCopy({ "public/dennisfj.sh": "dennisfj.sh" });
  eleventyConfig.addPassthroughCopy("CNAME");
  // RSS wants RFC 822 dates; used by src/feed.njk.
  eleventyConfig.addFilter("rssDate", date => new Date(date).toUTCString());
  eleventyConfig.addCollection("posts", function(collectionApi) {
    // Exclude the section's own index page, so collections.posts counts only
    // actual posts. That lets the header drop the Posts tab when every post is
    // hidden (see eleventyComputed.js) rather than linking to an empty page.
    return collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(post => post.url !== "/posts/");
  });
  eleventyConfig.addCollection("projects", function(collectionApi) {
    return collectionApi.getFilteredByGlob("src/projects/*.md");
  });
  eleventyConfig.addCollection("music", function(collectionApi) {
    return collectionApi.getFilteredByGlob("src/music/*.md");
  });
  return {
    dir: {
      input: "src",
      includes: "_includes",
      output: "_site"
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk"
  };
};
