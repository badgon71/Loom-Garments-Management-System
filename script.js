// Offline classroom demo only. These sample accounts are visible in the source.
const $ = selector => document.querySelector(selector);
const accounts = [
  ['ADM001','Admin','Admin123','Ayan',65000],
  ['HR001','HR Manager','Hr12345','Nila',48000],
  ['PM001','Production Manager','Prod123','Imran',52000],
  ['EMP001','Employee','Staff123','Maya',26000]
];
const people = ['Employees','Attendance','Salary','Leave'];
const factory = ['Production','Orders','Inventory'];
const menus = [[...people,...factory],people,factory,people.slice(1)];
let role, tab;
let data = {
  attendance:['Present','Present','Present','Absent'],
  salaries:accounts.map(row => row[4]),
  leave:[],
  orders:[['LG-201','Linen shirts',1200,840],['LG-202','Cotton uniforms',750,750],['LG-203','Twill overshirts',500,125]],
  stock:[['Linen','metres',1650],['Cotton','metres',2250],['Twill','metres',820],['Buttons','pieces',6400]]
};
const storageKey = 'loomGMS1';
try { data = JSON.parse(localStorage.getItem(storageKey)) || data; } catch {}
function save() {
  render();
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    $('#notice').textContent = 'Changes saved in this browser.';
  } catch { $('#notice').textContent = 'Browser storage unavailable. Changes last until you reload.'; }
}

$('#eye').onclick = () => {
  const show = $('#password').type === 'password';
  $('#password').type = show ? 'text' : 'password';
  $('#eye').setAttribute('aria-label', show ? 'Hide password' : 'Show password');
};
$('#help').onclick = () => $('#hint').hidden = !$('#hint').hidden;
$('#login form').oninput = () => $('#error').textContent = '';
$('#login form').onsubmit = event => {
  event.preventDefault();
  role = accounts.findIndex(a => a[0] === $('#staff').value.trim().toUpperCase() && a[2] === $('#password').value);
  if (role < 0) {
    $('#error').textContent = 'Incorrect employee ID or password.';
    return;
  }
  event.target.reset();
  if ($('#password').type === 'text') $('#eye').click();
  $('#hint').hidden = true;
  $('#error').textContent = '';
  document.body.classList.add('active');
  $('#photo').hidden = $('#login').hidden = true;
  $('#portal').hidden = false;
  $('#identity').textContent = accounts[role][3] + ' · ' + accounts[role][0];
  $('#title').textContent = accounts[role][1] + ' dashboard';
  tab = menus[role][0];
  render();
  $('#title').focus();
};
$('#logout').onclick = () => location.replace('login.html');
window.onpageshow = e => { if (e.persisted) location.reload(); };

function element(tag, text, parent) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}
function button(parent, label, action) {
  const b = element('button',label,parent);
  b.type = 'button';
  b.onclick = action;
  return b;
}
function table(headers,rows) {
  const t = element('table','',$('#panel'));
  const head = t.insertRow();
  headers.forEach(h => element('th',h,head));
  rows.forEach(row => {
    const tr = t.insertRow();
    row.forEach(value => {
      const cell = tr.insertCell();
      if (typeof value === 'function') value(cell);
      else cell.textContent = value;
    });
  });
}
function entry(fields, caption, submit) {
  const form = element('form','',$('#panel'));
  form.className = 'entry';
  const inputs = fields.map(([label,type]) => {
    const wrap = element('label',label,form);
    const select = Array.isArray(type);
    const input = element(select ? 'select' : 'input','',wrap);
    if (select) type.forEach(item => input.add(new Option(item)));
    else input.type = type;
    if (type === 'number') { input.min = 0; input.max = 9999999; }
    input.required = true;
    return input;
  });
  element('button',caption,form);
  form.onsubmit = e => {
    e.preventDefault();
    const message = submit(...inputs.map(i => i.tagName === 'SELECT' ? i.selectedIndex : i.type === 'number' ? i.valueAsNumber : i.value));
    if (message) $('#notice').textContent = message;
    else save();
  };
}
function render() {
  const {attendance,salaries,orders,stock,leave} = data;
  const pending = leave.filter(l => l[2] === 'Pending').length;
  const present = attendance.filter(a => a === 'Present').length;
  const open = orders.filter(o => o[3] < o[2]).length;
  const made = orders.reduce((total,o) => total + o[3],0);
  const money = n => n.toLocaleString('en-US');
  const cards = [
    [['Employees',accounts.length],['Present',present],['Open orders',open],['Leave requests',pending]],
    [['Employees',accounts.length],['Present',present],['Pending leave',pending]],
    [['Orders',orders.length],['Open orders',open],['Pieces sewn',money(made)]],
    [['Attendance',attendance[3]],['Monthly pay (BDT)',money(salaries[3])],['Pending leave',pending]]
  ];
  ['#cards','nav','#panel','#notice'].forEach(s => $(s).replaceChildren());
  cards[role].forEach(([name,value]) => element('strong',value,element('div',name,$('#cards'))));
  menus[role].forEach(name => {
    const b = button($('nav'),name,() => { tab = name; render(); });
    b.setAttribute('aria-pressed',name === tab);
  });
  element('h2',tab,$('#panel'));
  const users = role === 3 ? [3] : [0,1,2,3];
  if (tab === 'Employees') table(['Employee ID','Name','Role','Attendance'],accounts.map(([id,title,,name],i) => [id,name,title,attendance[i]]));
  if (tab === 'Attendance' || tab === 'Salary') {
    const pay = tab === 'Salary';
    if (role !== 3) entry([['Employee',accounts.map(a => a[3])],[pay ? 'Monthly pay (BDT)' : 'Status',pay ? 'number' : ['Present','Absent']]],'Update',(i,value) => {
      if (pay) salaries[i] = value;
      else attendance[i] = ['Present','Absent'][value];
    });
    table(['ID','Name',pay ? 'Monthly pay (BDT)' : 'Current shift'],users.map(i => [accounts[i][0],accounts[i][3],pay ? money(salaries[i]) : attendance[i]]));
  }
  if (tab === 'Leave') {
    if (role === 3) entry([['From','date'],['To','date']],'Apply for leave',(from,to) => {
      if (to < from) return 'End date must be on or after the start date.';
      if (leave.some(l => l[2] !== 'Declined' && from <= l[1] && to >= l[0])) return 'These dates overlap an existing request.';
      leave.push([from,to,'Pending']);
    });
    if (!leave.length) element('p','No leave requests yet.',$('#panel'));
    else table(['Employee','From','To','Status'],leave.map(l => ['Maya',l[0],l[1],cell => {
      if (role === 3 || l[2] !== 'Pending') cell.textContent = l[2];
      else ['Approve','Decline'].forEach(action => button(cell,action,() => { l[2] = action + 'd'; save(); }));
    }]));
  }
  if (tab === 'Production' || tab === 'Orders') {
    if (tab === 'Production') entry([['Order',orders.map(o => o[0])],['Total sewn','number']],'Update',(i,n) => {
      if (n > orders[i][2]) return 'Quantity exceeds the order size.';
      orders[i][3] = n;
    });
    else entry([['Product', ['Linen shirts','Cotton uniforms','Twill overshirts']],['Pieces','number']],'Add order',(i,n) => {
      if (!n) return 'Enter at least one piece.';
      orders.push(['LG-' + (201 + orders.length),orders[i][1],n,0]);
    });
    table(['Order','Product','Sewn','Ordered','Status'],orders.map(([id,item,total,n]) => [id,item,n,total,n === total ? 'Complete' : n ? 'In progress' : 'Queued']));
  }
  if (tab === 'Inventory') {
    entry([['Material',stock.map(s => s[0])],['New balance','number']],'Update',(i,n) => { stock[i][2] = n; });
    table(['Material','Unit','In stock'],stock);
  }
}
