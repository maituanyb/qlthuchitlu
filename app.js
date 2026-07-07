const STORAGE_KEY = 'cashflow_v1_data';
let data = loadData();

function defaultData(){
  return {
    users:[{email:'admin@congty.vn',password:'123456',role:'Admin'}],
    projects:[{id:id(),name:'Dự án mẫu A',client:'Khách hàng A',contractValue:500000000}],
    people:[{id:id(),name:'Nguyễn Văn A',type:'Nhân viên',phone:'',note:''}],
    transactions:[]
  };
}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function loadData(){return JSON.parse(localStorage.getItem(STORAGE_KEY)||'null')||defaultData()}
function saveData(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); renderAll()}
function money(n){return Number(n||0).toLocaleString('vi-VN')+' đ'}
function login(){
  const email=document.getElementById('loginEmail').value.trim();
  const pass=document.getElementById('loginPassword').value;
  const user=data.users.find(u=>u.email===email&&u.password===pass);
  if(!user) return alert('Sai email hoặc mật khẩu');
  sessionStorage.setItem('cashflow_login',email);
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  renderAll();
}
function logout(){sessionStorage.removeItem('cashflow_login');location.reload()}
window.onload=()=>{if(sessionStorage.getItem('cashflow_login')){loginScreen.classList.add('hidden');app.classList.remove('hidden');renderAll()}}
function showPage(page,btn){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active-page'));document.getElementById(page).classList.add('active-page');document.querySelectorAll('.nav').forEach(n=>n.classList.remove('active'));btn.classList.add('active');renderAll()}
function closeModal(){modal.classList.add('hidden');modalBody.innerHTML=''}
function openModal(html){modalBody.innerHTML=html;modal.classList.remove('hidden')}

function optionLists(){
  const projectOptions = '<option value="">Không gắn dự án</option>'+data.projects.map(p=>`<option value="${p.id}">${p.name}</option>`).join('');
  const personOptions = '<option value="">Không gắn cá nhân</option>'+data.people.map(p=>`<option value="${p.id}">${p.name}</option>`).join('');
  return {projectOptions,personOptions};
}
function openTransactionForm(editId=''){
  const t=data.transactions.find(x=>x.id===editId)||{};
  const {projectOptions,personOptions}=optionLists();
  openModal(`<h2>${editId?'Sửa':'Thêm'} phiếu thu/chi</h2>
  <div class="form-grid">
    <label>Loại giao dịch<select id="trType"><option value="income">Phiếu thu</option><option value="expense">Phiếu chi</option></select></label>
    <label>Ngày<input id="trDate" type="date" value="${t.date||new Date().toISOString().slice(0,10)}"></label>
    <label>Số tiền<input id="trAmount" type="number" value="${t.amount||''}"></label>
    <label>Nhóm thu/chi<input id="trCategory" value="${t.category||''}" placeholder="Lương, bảo hiểm, thiết bị..."></label>
    <label>Dự án<select id="trProject">${projectOptions}</select></label>
    <label>Cá nhân<select id="trPerson">${personOptions}</select></label>
    <label>Hình thức<select id="trMethod"><option>Tiền mặt</option><option>Chuyển khoản</option></select></label>
    <label>Trạng thái<select id="trStatus"><option>Đã thực hiện</option><option>Chờ duyệt</option><option>Đã duyệt</option><option>Hủy</option></select></label>
    <label class="full">Nội dung<textarea id="trNote">${t.note||''}</textarea></label>
    <label class="full">Chứng từ<input id="trFile" type="file" accept="image/*,.pdf"></label>
  </div><br><button onclick="saveTransaction('${editId}')">Lưu giao dịch</button>`);
  trType.value=t.type||'expense'; trProject.value=t.projectId||''; trPerson.value=t.personId||''; trMethod.value=t.method||'Tiền mặt'; trStatus.value=t.status||'Đã thực hiện';
}
function saveTransaction(editId){
  const file=document.getElementById('trFile').files[0];
  const base={id:editId||id(),type:trType.value,date:trDate.value,amount:Number(trAmount.value),category:trCategory.value,projectId:trProject.value,personId:trPerson.value,method:trMethod.value,status:trStatus.value,note:trNote.value,attachment:null,attachmentName:null};
  if(!base.amount||base.amount<=0) return alert('Vui lòng nhập số tiền');
  const finish=()=>{ if(editId){const old=data.transactions.find(x=>x.id===editId); Object.assign(old,base,{attachment:base.attachment||old.attachment,attachmentName:base.attachmentName||old.attachmentName});} else data.transactions.push(base); closeModal(); saveData(); };
  if(file){const reader=new FileReader(); reader.onload=()=>{base.attachment=reader.result;base.attachmentName=file.name;finish()}; reader.readAsDataURL(file);} else finish();
}
function deleteTransaction(idv){if(confirm('Xóa giao dịch này?')){data.transactions=data.transactions.filter(t=>t.id!==idv);saveData()}}
function getProjectName(idv){return data.projects.find(p=>p.id===idv)?.name||''}
function getPersonName(idv){return data.people.find(p=>p.id===idv)?.name||''}
function renderTransactions(){
  let list=[...data.transactions].sort((a,b)=>b.date.localeCompare(a.date));
  const ft=filterType?.value||'', fp=filterProject?.value||'', fpe=filterPerson?.value||'', s=(searchText?.value||'').toLowerCase();
  list=list.filter(t=>(!ft||t.type===ft)&&(!fp||t.projectId===fp)&&(!fpe||t.personId===fpe)&&(!s||(t.note||'').toLowerCase().includes(s)||(t.category||'').toLowerCase().includes(s)));
  transactionTable.innerHTML=table(['Ngày','Loại','Số tiền','Nhóm','Dự án','Cá nhân','Chứng từ',''],list.map(t=>[
    t.date,`<span class="tag ${t.type}">${t.type==='income'?'Thu':'Chi'}</span>`,money(t.amount),t.category||'',getProjectName(t.projectId),getPersonName(t.personId),t.attachment?`<a class="link" href="${t.attachment}" target="_blank">${t.attachmentName||'Xem'}</a>`:'',`<button onclick="openTransactionForm('${t.id}')">Sửa</button> <button class="danger" onclick="deleteTransaction('${t.id}')">Xóa</button>`]));
}
function table(headers,rows){return `<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${headers.length}" class="muted">Chưa có dữ liệu</td></tr>`}</tbody></table>`}

function openProjectForm(editId=''){const p=data.projects.find(x=>x.id===editId)||{};openModal(`<h2>${editId?'Sửa':'Thêm'} dự án</h2><div class="form-grid"><label>Tên dự án<input id="pName" value="${p.name||''}"></label><label>Khách hàng<input id="pClient" value="${p.client||''}"></label><label>Giá trị hợp đồng<input id="pValue" type="number" value="${p.contractValue||''}"></label></div><br><button onclick="saveProject('${editId}')">Lưu dự án</button>`)}
function saveProject(editId){const p={id:editId||id(),name:pName.value,client:pClient.value,contractValue:Number(pValue.value||0)}; if(!p.name)return alert('Nhập tên dự án'); if(editId)Object.assign(data.projects.find(x=>x.id===editId),p);else data.projects.push(p); closeModal(); saveData()}
function deleteProject(idv){if(confirm('Xóa dự án?')){data.projects=data.projects.filter(p=>p.id!==idv);saveData()}}
function renderProjects(){projectTable.innerHTML=table(['Tên dự án','Khách hàng','Giá trị HĐ','Đã thu','Đã chi','Tạm tính',''],data.projects.map(p=>{const inc=sum(data.transactions.filter(t=>t.projectId===p.id&&t.type==='income'));const exp=sum(data.transactions.filter(t=>t.projectId===p.id&&t.type==='expense'));return [p.name,p.client||'',money(p.contractValue),money(inc),money(exp),money(inc-exp),`<button onclick="openProjectForm('${p.id}')">Sửa</button> <button class="danger" onclick="deleteProject('${p.id}')">Xóa</button>`]}))}
function openPersonForm(editId=''){const p=data.people.find(x=>x.id===editId)||{};openModal(`<h2>${editId?'Sửa':'Thêm'} cá nhân</h2><div class="form-grid"><label>Họ tên<input id="peName" value="${p.name||''}"></label><label>Loại<select id="peType"><option>Nhân viên</option><option>Cộng tác viên</option><option>Khác</option></select></label><label>SĐT<input id="pePhone" value="${p.phone||''}"></label><label>Ghi chú<input id="peNote" value="${p.note||''}"></label></div><br><button onclick="savePerson('${editId}')">Lưu cá nhân</button>`); peType.value=p.type||'Nhân viên'}
function savePerson(editId){const p={id:editId||id(),name:peName.value,type:peType.value,phone:pePhone.value,note:peNote.value}; if(!p.name)return alert('Nhập họ tên'); if(editId)Object.assign(data.people.find(x=>x.id===editId),p);else data.people.push(p); closeModal(); saveData()}
function deletePerson(idv){if(confirm('Xóa cá nhân?')){data.people=data.people.filter(p=>p.id!==idv);saveData()}}
function renderPeople(){personTable.innerHTML=table(['Họ tên','Loại','SĐT','Đã nhận/thu','Đã chi','Cân đối',''],data.people.map(p=>{const inc=sum(data.transactions.filter(t=>t.personId===p.id&&t.type==='income'));const exp=sum(data.transactions.filter(t=>t.personId===p.id&&t.type==='expense'));return [p.name,p.type,p.phone||'',money(inc),money(exp),money(inc-exp),`<button onclick="openPersonForm('${p.id}')">Sửa</button> <button class="danger" onclick="deletePerson('${p.id}')">Xóa</button>`]}))}
function sum(arr){return arr.reduce((s,t)=>s+Number(t.amount||0),0)}
function renderDashboard(){const inc=sum(data.transactions.filter(t=>t.type==='income'));const exp=sum(data.transactions.filter(t=>t.type==='expense'));totalIncome.textContent=money(inc);totalExpense.textContent=money(exp);balance.textContent=money(inc-exp);transactionCount.textContent=data.transactions.length;recentTransactions.innerHTML=table(['Ngày','Loại','Số tiền','Nội dung'],[...data.transactions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(t=>[t.date,t.type==='income'?'Thu':'Chi',money(t.amount),t.note||t.category||'']))}
function renderReports(){projectReport.innerHTML=table(['Dự án','Thu','Chi','Còn lại'],data.projects.map(p=>{const inc=sum(data.transactions.filter(t=>t.projectId===p.id&&t.type==='income'));const exp=sum(data.transactions.filter(t=>t.projectId===p.id&&t.type==='expense'));return[p.name,money(inc),money(exp),money(inc-exp)]}));personReport.innerHTML=table(['Cá nhân','Thu','Chi','Cân đối'],data.people.map(p=>{const inc=sum(data.transactions.filter(t=>t.personId===p.id&&t.type==='income'));const exp=sum(data.transactions.filter(t=>t.personId===p.id&&t.type==='expense'));return[p.name,money(inc),money(exp),money(inc-exp)]}))}
function renderFilters(){if(!filterProject)return;filterProject.innerHTML='<option value="">Tất cả dự án</option>'+data.projects.map(p=>`<option value="${p.id}">${p.name}</option>`).join('');filterPerson.innerHTML='<option value="">Tất cả cá nhân</option>'+data.people.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}
function renderAll(){renderFilters();renderDashboard();renderTransactions();renderProjects();renderPeople();renderReports()}
function exportCSV(){const rows=[['Ngay','Loai','So tien','Nhom','Du an','Ca nhan','Hinh thuc','Trang thai','Noi dung'],...data.transactions.map(t=>[t.date,t.type==='income'?'Thu':'Chi',t.amount,t.category,getProjectName(t.projectId),getPersonName(t.personId),t.method,t.status,t.note])];const csv=rows.map(r=>r.map(v=>`"${String(v||'').replaceAll('"','""')}"`).join(',')).join('\n');downloadBlob('\ufeff'+csv,'bao-cao-thu-chi.csv','text/csv')}
function printReport(){window.print()}
function backupData(){downloadBlob(JSON.stringify(data,null,2),'sao-luu-thu-chi.json','application/json')}
function downloadBlob(content,name,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click()}
function restoreData(e){const file=e.target.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{data=JSON.parse(r.result);saveData();alert('Khôi phục thành công')}catch{alert('File không hợp lệ')}};r.readAsText(file)}
function clearAllData(){if(confirm('Xóa toàn bộ dữ liệu?')){data=defaultData();saveData()}}
