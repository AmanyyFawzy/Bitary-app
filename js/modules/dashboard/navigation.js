export const navigation = {
  goToClinic() {
    if (typeof route === "function") route("clinic.html");
    else window.location.href = "clinic.html";
  },

  openClinicWithAnimalFilter(animalId, animalName) {
    sessionStorage.setItem(
      "selectedAnimal",
      JSON.stringify({ id: animalId, name: animalName, type: "animal" })
    );
    sessionStorage.removeItem("selectedCategory");
    this.goToClinic();
  },

  openCategoryProducts(categoryId, categoryName) {
    sessionStorage.setItem(
      "selectedCategory",
      JSON.stringify({ id: categoryId, name: categoryName, type: "category" })
    );
    sessionStorage.removeItem("selectedAnimal");
    this.goToClinic();
  }
};