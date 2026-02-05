const citySelected = document.getElementById("citySelect");

//fetch cities from api
async function getAllCities() {
  try {
    let response =await fetch("http://vet-icon.com/api/v1/cities");
    let result = await response.json();
    let cities = result.data;
    cities.forEach(city=>{
        const option=document.createElement('option');
        option.value=city.id;
        option.textContent=city.name;
        citySelected.appendChild(option)
    })
  } catch (error) {
    console.error("Error loading cities:", err);
  }
}
getAllCities();
