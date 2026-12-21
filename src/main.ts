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
  deleteAll: checkNull<HTMLButtonElement>('#delete-all'),
}
const { todoInput, errorMessage, todoElements, todoForm, deleteAll } =
  checkedElement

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
// --- Verify task value ---
function commitTodos(next: Todo[]): boolean {
  if (saveTodos(next)) {
    todos = next
    errorMessage.style.display = 'none'
    return true
  }
  errorMessage.textContent = "Couldn't save your change"
  errorMessage.style.display = 'contents'
  return false
}
// --- Render ---
function renderTodo(todo: Todo): void {
  const li = document.createElement('li')
  const optionFieldset = document.createElement('fieldset')
  const taskFieldset = document.createElement('fieldset')
  optionFieldset.classList.add('format-option')
  taskFieldset.classList.add('format-task')
  const optionLegend = document.createElement('legend')
  const taskLegend = document.createElement('legend')
  taskLegend.textContent = 'Task :'
  optionLegend.textContent = 'Option :'
  const label = document.createElement('label')
  const checkBox = document.createElement('input')
  checkBox.classList.add('checkbox-input')
  checkBox.type = 'checkbox'
  checkBox.checked = todo.done
  checkBox.addEventListener('change', () => {
    const latest = loadTodos() ?? todos
    const next = latest.map((t) =>
      t.id === todo.id ? { ...t, done: checkBox.checked } : t,
    )
    if (!commitTodos(next)) {
      checkBox.checked = !checkBox.checked
      return
    }
    renderAll()
  })
  label.append(checkBox, 'Done')
  label.classList.add('check-box')
  const deleteBtn = document.createElement('button')
  deleteBtn.classList.add('delete-btn', 'card-style')
  deleteBtn.type = 'button'
  deleteBtn.innerHTML = '<span>Delete</span>'
  deleteBtn.addEventListener('click', () => {
    const id = li.dataset.id
    if (!id) return
    const latest = loadTodos() ?? todos
    if (!commitTodos(latest.filter((t) => t.id !== id))) return
    renderAll()
  })
  taskFieldset.append(taskLegend)
  optionFieldset.append(optionLegend, label, deleteBtn)
  const span = document.createElement('span')
  span.textContent = todo.text
  span.classList.add('todo-text')
  taskFieldset.append(span)
  const separator = document.createElement('div')
  separator.classList.add('todo-separator')
  separator.setAttribute('aria-hidden', 'true')
  li.dataset.id = todo.id
  li.classList.add('todo-item', 'card-style')
  li.classList.toggle('done', todo.done)
  li.append(taskFieldset, separator, optionFieldset)
  todoElements.appendChild(li)
}
function renderAll(): void {
  deleteAll.disabled = todos.length === 0
  todoElements.innerHTML = ''
  todos.forEach(renderTodo)
}

// --- Add ---
function addTask(): void {
  const text = todoInput.value.trim()
  if (text === '') {
    errorMessage.textContent = 'Please enter a task.'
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
  if (!commitTodos([...latest, newTodo])) return
  renderAll()
}
// --- Events ---
todoForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault()
  addTask()
  todoInput.value = ''
})
deleteAll.addEventListener('click', () => {
  if (!todos.length) return
  if (!commitTodos([])) return
  renderAll()
})
window.addEventListener('storage', (event: StorageEvent) => {
  if (event.key !== TODOS_KEY && event.key !== null) return
  const loaded = loadTodos()
  if (loaded === null) return
  todos = loaded
  renderAll()
})
// --- Render All ---
renderAll()
