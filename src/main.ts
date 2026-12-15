// -- Types --
interface Todo {
  id: string
  text: string
  done: boolean
}
// --- DOM ---
const checkNull = <T extends HTMLElement>(id: string): T => {
  const elementCheck = document.querySelector<T>(id)
  if (!elementCheck) {
    throw new Error(`${id} value is null`)
  }
  return elementCheck
}

const checkedElement = {
  todoInput: checkNull<HTMLInputElement>('#todo-input'),
  todoElements: checkNull<HTMLUListElement>('#todo-elements'),
  errorMessage: checkNull<HTMLSpanElement>('#error-message'),
  todoForm: checkNull<HTMLFormElement>('#todo-form'),
}
const { todoInput, errorMessage, todoElements, todoForm } = checkedElement

// --- Storage keys ---
const TODOS_KEY = 'todos'
// --- Save ---
function saveTodos(todos: Todo[]): boolean {
  try {
    localStorage.setItem(TODOS_KEY, JSON.stringify(todos))
    return true
  } catch (err) {
    console.error('Could not save todos', err)
    return false
  }
}
// ---- Load ----
function isTodo(x: unknown): x is Todo {
  return (
    typeof x === 'object' &&
    x !== null &&
    typeof (x as Todo).id === 'string' &&
    typeof (x as Todo).text === 'string' &&
    typeof (x as Todo).done === 'boolean'
  )
}

function loadTodos(): Todo[] | null {
  try {
    const rawTodo = localStorage.getItem(TODOS_KEY)
    if (rawTodo === null) return []
    const parsed: unknown = JSON.parse(rawTodo)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isTodo)
  } catch {
    console.log('Error task did not load or is false')
    return null
  }
}
// --- State ---
let todos: Todo[] = loadTodos() ?? []
// --- Render ---
function renderTodo(todo: Todo): void {
  const li = document.createElement('li')
  const fieldset = document.createElement('fieldset')
  fieldset.classList.add('format-option')
  const legend = document.createElement('legend')
  legend.textContent = 'Option :'
  const div = document.createElement('div')
  div.classList.add('todo-manage')
  const label = document.createElement('label')
  const checkBox = document.createElement('input')
  checkBox.classList.add('checkbox-input')
  checkBox.type = 'checkbox'
  checkBox.checked = todo.done
  checkBox.addEventListener('change', () => {
    todo.done = checkBox.checked
    li.classList.toggle('done', todo.done)
    saveTodos(todos)
  })
  label.append(checkBox, 'Done')
  label.classList.add('check-box')
  const deleteBtn = document.createElement('button')
  deleteBtn.classList.add('delete-btn', 'card-style')
  deleteBtn.type = 'button'
  deleteBtn.textContent = 'Delete'
  deleteBtn.addEventListener('click', () => {
    const id = li.dataset.id
    if (!id) return
    todos = todos.filter((t) => t.id !== id)
    renderAll()
    saveTodos(todos)
  })
  div.append(label, deleteBtn)
  fieldset.append(legend, div)
  const span = document.createElement('span')
  span.textContent = todo.text
  span.classList.add('todo-text', 'card-style')
  li.dataset.id = todo.id
  li.classList.add('todo-item')
  li.classList.toggle('done', todo.done)
  li.append(span, fieldset)
  todoElements.appendChild(li)
}
function renderAll(): void {
  todoElements.innerHTML = ''
  todos.forEach(renderTodo)
}
// --- Add ---
function addTask(): void {
  const text = todoInput.value.trim()
  if (text === '') {
    errorMessage.style.display = 'contents'
    return
  }
  errorMessage.style.display = 'none'

  const newTodo: Todo = {
    id: crypto.randomUUID(),
    text,
    done: false,
  }
  const latest = loadTodos() ?? todos
  latest.push(newTodo)
  todos = latest
  renderAll()
  saveTodos(todos)
}
// --- Events ---
todoForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault()
  addTask()
  todoInput.value = ''
})
window.addEventListener('storage', (event: StorageEvent) => {
  if (event.key !== TODOS_KEY && event.key !== null) return
  todos = loadTodos() ?? todos
  renderAll()
})
// --- Render All ---
renderAll()
