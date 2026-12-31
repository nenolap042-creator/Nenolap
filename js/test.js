// Example: Data save karne ka function
  window.saveDataToDB = async function(collectionName, dataObj) {
    try {
      const docRef = await addDoc(collection(db, collectionName), dataObj);
      console.log("Data saved with ID:", docRef.id);
    } catch (e) {
      console.error("Error saving data:", e);
    }
  };

  // Example: DB se sara data laane (fetch) ka function
  window.loadDataFromDB = async function(collectionName) {
    const querySnapshot = await getDocs(collection(db, collectionName));
    const items = [];
    querySnapshot.forEach((d) => {
      items.push({ id: d.id, ...d.data() });
    });
    return items;
  };

  // Example: Page load hote hi data fetch karna
  window.addEventListener("DOMContentLoaded", async () => {
    const products = await window.loadDataFromDB("products"); // ya "orders", "customers"
    console.log("DB Data:", products);
    // Yahan apna table/cards render karne wala function call karein
  });