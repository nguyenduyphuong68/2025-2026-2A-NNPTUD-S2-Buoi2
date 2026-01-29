const API_URL = 'http://localhost:3000';


async function GetData() {
    try {
        let res = await fetch(`${API_URL}/posts`);
        if (res.ok) {
            let posts = await res.json();
            let bodyTable = document.getElementById('body-table');
            bodyTable.innerHTML = '';
            for (const post of posts) {
                bodyTable.innerHTML += convertObjToHTML(post);
            }
        }
    } catch (error) { console.error("Lỗi rồi: ", error); }
}


function convertObjToHTML(post) {

    const textStyle = post.isDeleted ? 'style="text-decoration: line-through; color: gray;"' : '';
    
    return `
        <tr>
            <td ${textStyle}>${post.id}</td>
            <td ${textStyle}>${post.title}</td>
            <td ${textStyle}>${post.views}</td>
            <td>
                <button onclick="Edit('${post.id}', '${post.title}', '${post.views}')">Sửa</button>
                <button onclick="Delete('${post.id}')">Xóa mềm</button>
                <button onclick="ShowCommentBox('${post.id}')">Comments</button>
            </td>
        </tr>
        <tr id="comment-row-${post.id}" style="display:none">
            <td colspan="4">
                <div id="comment-list-${post.id}"></div>
                <input type="text" id="new-comment-${post.id}" placeholder="Nhập comment..."/>
                <button onclick="AddComment('${post.id}')">Gửi</button>
            </td>
        </tr>
    `;
}


async function Save() {
    let id = document.getElementById("id_txt").value;
    let title = document.getElementById("title_txt").value;
    let views = document.getElementById("views_txt").value;

    let method = "POST";
    let url = `${API_URL}/posts`;


    if (!id) {
        let allRes = await fetch(`${API_URL}/posts`);
        let allPosts = await allRes.json();

        let maxId = allPosts.length > 0 ? Math.max(...allPosts.map(p => parseInt(p.id) || 0)) : 0;
        id = (maxId + 1).toString();
    } else {
 
        method = "PUT";
        url = `${API_URL}/posts/${id}`;
    }

    await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, title, views, isDeleted: false })
    });

    // Reset form
    document.getElementById("id_txt").value = '';
    document.getElementById("title_txt").value = '';
    document.getElementById("views_txt").value = '';
    GetData();
}

async function Delete(id) {
    await fetch(`${API_URL}/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDeleted: true })
    });
    GetData();
}


async function ShowCommentBox(postId) {
    let row = document.getElementById(`comment-row-${postId}`);
    row.style.display = row.style.display === 'none' ? 'table-row' : 'none';
    LoadComments(postId);
}

async function LoadComments(postId) {
    let res = await fetch(`${API_URL}/comments?postId=${postId}`);
    let comments = await res.json();
    let div = document.getElementById(`comment-list-${postId}`);
    div.innerHTML = comments.map(c => `
        <div style="margin: 5px; border-bottom: 1px solid #eee">
            <span>${c.text}</span>
            <button onclick="DeleteComment('${c.id}', '${postId}')">X</button>
        </div>
    `).join('');
}

async function AddComment(postId) {
    let text = document.getElementById(`new-comment-${postId}`).value;
    if(!text) return;
    
    let allC = await (await fetch(`${API_URL}/comments`)).json();
    let maxId = allC.length > 0 ? Math.max(...allC.map(c => parseInt(c.id) || 0)) : 0;

    await fetch(`${API_URL}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: (maxId + 1).toString(), postId, text })
    });
    document.getElementById(`new-comment-${postId}`).value = '';
    LoadComments(postId);
}

async function DeleteComment(id, postId) {
    await fetch(`${API_URL}/comments/${id}`, { method: "DELETE" });
    LoadComments(postId);
}

function Edit(id, title, views) {
    document.getElementById("id_txt").value = id;
    document.getElementById("title_txt").value = title;
    document.getElementById("views_txt").value = views;
}

window.onload = GetData;