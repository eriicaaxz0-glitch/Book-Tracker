const booksGrid = document.getElementById("booksGrid");
const searchInput = document.getElementById("searchInput");
const stats = document.getElementById("stats");
const mainContent = document.getElementById("mainContent");

const modal = document.getElementById("modal");
const openModal = document.getElementById("openModal");
const closeModal = document.getElementById("closeModal");
const saveBookBtn = document.getElementById("saveBookBtn");
const modalTitle = document.getElementById("modalTitle");

const titleInput = document.getElementById("titleInput");
const authorInput = document.getElementById("authorInput");
const progressInput = document.getElementById("progressInput");
const coverFileInput = document.getElementById("coverFileInput");

const settingsModal = document.getElementById("settingsModal");
const closeSettings = document.getElementById("closeSettings");

const navLinks = document.querySelectorAll(".sidebar nav a");

let books = JSON.parse(localStorage.getItem("books")) || [];
let editIndex = null;

function save(){ localStorage.setItem("books", JSON.stringify(books)); }

function render(list=books){
  booksGrid.innerHTML="";
  list.forEach((b,i)=>{
    const card=document.createElement("div");
    card.className="book-card";
    card.innerHTML=`
      <img src="${b.cover}" />
      <strong>${b.title}</strong>
      <small>${b.author}</small>
      <div class="progress"><div style="width:${b.progress||0}%"></div></div>
      <small>${b.progress||0}%</small>
      <div class="book-actions">
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;
    card.querySelector(".delete-btn").onclick=()=>{books.splice(i,1); save(); render();}
    card.querySelector(".edit-btn").onclick=()=>{
      editIndex=i;
      modalTitle.textContent="Edit Book";
      titleInput.value=b.title;
      authorInput.value=b.author;
      progressInput.value=b.progress||0;
      coverFileInput.value="";
      modal.classList.remove("hidden");
    };
    booksGrid.appendChild(card);
  });
  const avg=books.length ? Math.round(books.reduce((a,b)=>a+(b.progress||0),0)/books.length) : 0;
  stats.textContent=`Books: ${books.length} • Avg progress: ${avg}%`;
}

openModal.onclick=()=>{
  editIndex=null;
  modalTitle.textContent="Add a Book";
  titleInput.value=authorInput.value=progressInput.value="";
  coverFileInput.value="";
  modal.classList.remove("hidden");
};
closeModal.onclick=()=>modal.classList.add("hidden");
saveBookBtn.onclick=()=>{
  if(!titleInput.value||!authorInput.value){alert("Title and Author are required!");return;}
  const file=coverFileInput.files[0];
  if(file){
    const reader=new FileReader();
    reader.onload=()=>saveBook(reader.result);
    reader.readAsDataURL(file);
  }else saveBook(null);
};
function saveBook(coverData){
  const data={title:titleInput.value,author:authorInput.value,progress:Number(progressInput.value)||0,
    cover:coverData||(editIndex!==null?books[editIndex].cover:"https://via.placeholder.com/160x200.png?text=Book")};
  if(editIndex!==null) books[editIndex]=data; else books.push(data);
  save(); render(); modal.classList.add("hidden");
}

searchInput.oninput=()=>{
  const q=searchInput.value.toLowerCase();
  render(books.filter(b=>b.title.toLowerCase().includes(q)||b.author.toLowerCase().includes(q)));
};

closeSettings.onclick=()=>settingsModal.classList.add("hidden");

// Sidebar navigation
navLinks.forEach(link=>{
  link.onclick=(e)=>{
    e.preventDefault();
    navLinks.forEach(l=>l.classList.remove("active"));
    link.classList.add("active");
    const panel=link.dataset.panel;
    if(panel==="home"){ render(); } // main page stays
    else if(panel==="books"){ mainContent.innerHTML=`<h2>My Books</h2><section class="books" id="booksGrid"></section><footer class="footer"><p>Made by Erica</p></footer>`; render(); }
    else if(panel==="timer"){ mainContent.innerHTML=`<h2>Reading Timer</h2><p>Timer panel content here...</p><footer class="footer"><p>Made by Erica</p></footer>`; }
    else if(panel==="notification"){ mainContent.innerHTML=`<h2>Notifications</h2><p>No new notifications</p><footer class="footer"><p>Made by Erica</p></footer>`; }
    else if(panel==="settings"){ settingsModal.classList.remove("hidden"); }
  }
});

render();
