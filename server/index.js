import { app } from "./app.js";

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server รันที่ http://localhost:${PORT}`);
});