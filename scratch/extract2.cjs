const fs = require('fs');
const content = fs.readFileSync('dist/assets/index-iVB_XQi0.js', 'utf8');

function searchAround(query, before = 200, after = 800) {
  let index = content.indexOf(query);
  if (index !== -1) {
    console.log(`Match: ... ${content.slice(index - before, index + query.length + after)} ...`);
  } else {
    console.log("No match found for", query);
  }
}

searchAround("mad_tofu_cloak");
searchAround("toady_hat");
searchAround("royal_gobball_sword");
