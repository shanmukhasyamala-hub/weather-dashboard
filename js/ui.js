export function showLoader(loader){
  loader.classList.remove("hidden");
}

export function hideLoader(loader){
  loader.classList.add("hidden");
}

export function showError(element,message){
  element.innerHTML = message;
}

export function clearError(element){
  element.innerHTML = "";
}