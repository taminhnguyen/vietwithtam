/** @type {import('next').NextConfig} */
module.exports = {
  // The practice games page is one static file: public/hoc.html, served at /hoc
  async rewrites() {
    return [{ source: "/hoc", destination: "/hoc.html" }];
  },
};
