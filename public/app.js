const form = document.querySelector('#resume-form');
const formStatus = document.querySelector('#form-status');

const resumeStatus = document.querySelector('#resume-status');
const resumeItems = document.querySelector('#resume-items');
const template = document.querySelector('#resume-item-template');

const dateStatus = document.querySelector('#date-status');
const tasks = document.querySelector('#tasklistHolder');
const taskTemplate = document.querySelector('#task-template');

const dateIncludedStatus = document.querySelector('#date-included-status');
const tasksIncluded = document.querySelector('#dayHolder');
const viewCalTemplate = document.querySelector('#viewCalTemplate');

const submitButton = form.querySelector('button[type="submit"]');
const cancelEditButton = document.querySelector('#cancel-edit');
const fields = [...form.querySelectorAll('input, textarea')];
let editingId = null;
let busy = false;

// in calendar
var calTemplate = document.querySelector("#inCalTemplate");
var calendar = document.querySelector("#calendar");
var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var thisMonth = document.querySelector("#month");

var tasksPerDay = [];

export function setBusy(value) {
  busy = value;
  submitButton.disabled = value;
  cancelEditButton.disabled = value;
  for (const field of fields) field.disabled = value;
  for (const button of resumeItems.querySelectorAll('button')) button.disabled = value;
}

function clearForm() {
  editingId = null;
  form.reset();
  submitButton.textContent = 'Add Activity';
  cancelEditButton.hidden = true;
  for (const field of fields) {
    field.setCustomValidity('');
    field.removeAttribute('aria-invalid');
    document.getElementById(`${field.id}-error`).textContent = '';
  }
}

function editItem(item) {
  if (busy) return;
  clearForm();
  editingId = item._id;
  for (const field of fields) field.value = item[field.name] ?? '';
  submitButton.textContent = 'Save changes';
  cancelEditButton.hidden = false;
  formStatus.textContent = 'Editing Activity.';
  fields[0].focus();
}

cancelEditButton.addEventListener('click', () => {
  clearForm();
  formStatus.textContent = 'Edit cancelled.';
  fields[0].focus();
});

function validateField(field) {
  if (field.type === 'text') {
    field.setCustomValidity(field.validity.valueMissing || field.value.trim() ? '' : 'Enter a value that is not just whitespace.');
  }
  const valid = field.checkValidity();
  document.getElementById(`${field.id}-error`).textContent = valid ? '' : field.validationMessage;
  if (valid) field.removeAttribute('aria-invalid');
  else field.setAttribute('aria-invalid', 'true');
  return valid;
}

for (const field of fields) {
  field.addEventListener('input', () => validateField(field));
  field.addEventListener('blur', () => validateField(field));
}

async function loadItems() {
  resumeStatus.textContent = 'Loading Activities…';
  dateStatus.textContent = 'Loading Activities…';
  try {
    const response = await fetch('/api/resume-items');
    if (!response.ok) throw new Error('Unable to load activities. Please try again later.');
    const items = await response.json();
    const fragment = document.createDocumentFragment();
    const viewerFragment = document.createDocumentFragment();
    const inCalFragment = document.createDocumentFragment();
    for (const item of items) {
      const node = template.content.cloneNode(true);
      node.querySelector('article').dataset.itemId = item._id;
      node.querySelector('article').classList.add(item.activityType);
      node.querySelector('article').style.setProperty('--l', `${70+(3-item.energy)*10}%`);
      node.querySelector('.activityName').textContent = item.activityName;
      node.querySelector('.activityType').textContent = item.activityType;
      // node.querySelector('.energy').textContent = item.energy;
      // node.querySelector('.desc').textContent = item.desc;
      const editButton = node.querySelector('.edit-item');
      const deleteButton = node.querySelector('.delete-item');
      // const addButton = node.querySelector('.addToCal');
      editButton.setAttribute('aria-label', `Edit ${item.activityName}: ${item.activityType}`);
      deleteButton.setAttribute('aria-label', `Delete ${item.activityName}: ${item.activityType}`);
      // addButton.setAttribute('aria-label', `Add ${item.activityName}: ${item.activityType}`);
      editButton.disabled = busy;
      deleteButton.disabled = busy;
      // addButton.disabled = busy;
      editButton.addEventListener('click', () => editItem(item));
      deleteButton.addEventListener('click', () => deleteItem(item, deleteButton.closest('article')));
      fragment.append(node);

      const viewNode = taskTemplate.content.cloneNode(true);
      viewNode.querySelector('article').dataset.itemId = item._id;
      viewNode.querySelector('article').classList.add(item.activityType);
      viewNode.querySelector('article').style.setProperty('--l', `${70+(3-item.energy)*10}%`);
      viewNode.querySelector('.activityName').textContent = item.activityName;
      viewNode.querySelector('.desc').textContent = item.desc;
      viewNode.querySelector('.energy').textContent = item.energy;
      const addButton = viewNode.querySelector('.addToCal');
      addButton.setAttribute('aria-label', `Add ${item.activityName}: ${item.activityType}`);
      // addButton.setAttribute('onclick', `addToCal("${item._id}", "${document.getElementById('date').value}")`);
      addButton.disabled = busy;
      viewerFragment.append(viewNode);

      const inCalNode = calendar.querySelector(`[data-item-id="${item._id}"]`);
      if (inCalNode !== null){
        // console.log(item.activityName);
        inCalNode.classList.add(item.activityType);
        inCalNode.style.setProperty('--l', `${70+(3-item.energy)*10}%`);
        inCalNode.querySelector('.activityName').textContent = item.activityName;

        // console.log(tasksPerDay);
        // tasksPerDay = [];

        // const viewIncludedNode = viewCalTemplate.content.cloneNode(true);
        // viewIncludedNode.querySelector('article').dataset.itemId = item._id;
        // viewIncludedNode.querySelector('article').classList.add(item.activityType);
        // viewIncludedNode.querySelector('article').style.setProperty('--l', `${70+(3-item.energy)*10}%`);
        // viewIncludedNode.querySelector('.activityName').textContent = item.activityName;
        // viewIncludedNode.querySelector('.desc').textContent = item.desc;
        // viewIncludedNode.querySelector('.energy').textContent = item.energy;
        // // const deleteIncludedButton = viewNode.querySelector('.delete-item');
        // // deleteIncludedButton.setAttribute('aria-label', `Delete ${item.activityName}: ${item.activityType}`);
        // // deleteIncludedButton.disabled = busy;
        // inCalFragment.append(viewIncludedNode);

        // dateIncludedStatus.textContent = '';
      }else{
        console.log(item.activityName);
        // dateIncludedStatus.textContent = 'No activities scheduled today. Add from the list below';
      }
    }
    resumeItems.replaceChildren(fragment);
    tasks.replaceChildren(viewerFragment);
    // tasksIncluded.replaceChildren(inCalFragment);
    resumeStatus.textContent = items.length ? '' : 'No activities yet';
    dateStatus.textContent = items.length ? '' : 'No activities yet. Add activites to your list and they will appear here';
    return true;
  } catch (error){
    console.log(error);
    resumeStatus.textContent = 'Unable to load activities. Please refresh the page to try again.';
    return false;
  }
}

async function loadDateItems() {
  try {
    const response = await fetch('/api/date-items');
    if (!response.ok) throw new Error('Unable to load activities. Please try again later.');
    const items = await response.json();
    for(const item of items){
      const calNode = calTemplate.content.cloneNode(true);
      if (months[item.date.month] == thisMonth.innerHTML){
        calNode.querySelector('article').dataset.itemId = item._id;
        calNode.querySelector('article').style.gridRow = `span ${item.size}`;
        calNode.querySelector(".task").dataset.itemId = item.task;
        var findDay = calendar.querySelector(`#d${item.date.day}`);

        findDay.append(calNode);

        // if (calNode.querySelector('article').innerHTML.includes(item._id)){
        //   tasksPerDay.push(item.task);
        // }
      }
    }

    loadItems();
  }catch (error){
    console.log(error);
    // resumeStatus.textContent = 'Unable to load activities. Please refresh the page to try again.';
    return false;
  }
}

async function deleteItem(item, article) {
  if (busy || !confirm(`Delete ${item.activityName}: ${item.activityType}?`)) return;
  setBusy(true);
  resumeStatus.textContent = 'Deleting Activity…';
  try {
    const response = await fetch(`/api/resume-item?id=${encodeURIComponent(item._id)}`, { method: 'DELETE' });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || 'Unable to delete the activity. Please try again.');
    }
    article.remove();
    if (editingId === item._id) {
      clearForm();
      formStatus.textContent = 'The activity you were editing was deleted.';
    }
    if (await loadItems()) {
      resumeStatus.textContent = resumeItems.children.length ? 'Activity deleted.' : 'Activity deleted. No activities yet.';
    }
    else resumeStatus.textContent = 'Activity deleted, but the list could not be refreshed.';
  } catch (error) {
    resumeStatus.textContent = error.message || 'Unable to delete the activity. Please try again.';
  } finally {
    setBusy(false);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy) return;
  formStatus.textContent = '';
  const validity = fields.map(validateField);
  if (validity.includes(false)) {
    fields[validity.indexOf(false)].focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  // if (!data.end_year) delete data.end_year;
  const isEditing = editingId !== null;
  const url = isEditing ? `/api/resume-item?id=${encodeURIComponent(editingId)}` : '/api/resume-item';
  setBusy(true);
  formStatus.textContent = 'Saving Activity…';
  try {
    const response = await fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || 'Unable to save the activity. Please try again.');
    }
    if (isEditing) {
      for (const article of resumeItems.querySelectorAll('article')) {
        if (article.dataset.itemId === editingId) article.remove();
      }
    }
    clearForm();
    formStatus.textContent = isEditing ? 'Activity updated.' : 'Activity saved.';
    if (!await loadItems()) formStatus.textContent = 'Activity saved, but the list could not be refreshed.';
  } catch (error) {
    formStatus.textContent = error.message || 'Unable to save the activity. Please try again.';
  } finally {
    setBusy(false);
  }
});

loadDateItems();
// loadItems();