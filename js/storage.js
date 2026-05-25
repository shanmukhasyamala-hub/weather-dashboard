export function saveRecentSearch(city){

  let searches =
    JSON.parse(localStorage.getItem("recentSearches")) || [];

  if(!searches.includes(city)){
    searches.unshift(city);
  }

  searches = searches.slice(0,5);

  localStorage.setItem(
    "recentSearches",
    JSON.stringify(searches)
  );
}

export function getRecentSearches(){
  return JSON.parse(localStorage.getItem("recentSearches")) || [];
}