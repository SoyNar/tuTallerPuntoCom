import '../components/footer.js'
import '../components/navbar.js'
import '../components/link-const.js'
import "https://cdn.jsdelivr.net/npm/bootstrap@5.3.X/dist/js/bootstrap.bundle.min.js";
import { iniciarMascotaChat } from "../components/js/chat-chispa/index.js";


function cargarEstilosChat() {
  if (document.getElementById("tt-chat-css")) return;
  const link = document.createElement("link");
  link.id = "tt-chat-css";
  link.rel = "stylesheet";
  link.href = new URL("../css/chat.css", import.meta.url).href;
  document.head.appendChild(link);
}

cargarEstilosChat();
iniciarMascotaChat();
