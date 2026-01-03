const productivity_slider = document.getElementById("productivity_slider")
const display_productivity = document.getElementById("display_productivity")
const save_btn = document.getElementById("save_btn")
const text_entry = document.getElementById("text_entry")
const streak_counter = document.getElementById("streak_counter")

let editing = false
let editingDate = new Date()

productivity_slider.addEventListener("change", () => {
    display_productivity.textContent = productivity_slider.value
})

function getKey(date) {
    const today = date.toISOString().split("T")[0];
    return `focuslog-${today}`;
}

save_btn.addEventListener("click", () => {
    if (editing) {
        saveLog(editingDate)
    } else {
        saveLog(new Date())
    }
    loadLogs()
})

function saveLog(date) {
    if (text_entry.value == "") {
        alert("Are you sure to save an empty log?")
    } else {
        const entry = {
            text: text_entry.value,
            productivity_level: productivity_slider.value,
            date: date.toISOString().split("T")[0]
        };

        localStorage.setItem(
            getKey(date),
            JSON.stringify(entry)
        )

        if (editing) {
            editing = false
        }

        productivity_slider.value = 5
        text_entry.value = ""
        display_productivity.textContent = productivity_slider.value
        alert("Saved")
    }
}

window.addEventListener("DOMContentLoaded", loadLogs)

function loadLogs() {
    // Filter logs
    const logs = []
    for (let i = localStorage.length; i >= 0; i--) {
        const key = localStorage.key(i)
        if (key && key.startsWith("focuslog-")) {
            const entry = JSON.parse(localStorage.getItem(key))
            logs.push(entry)
        }
    }

    // Loop through localStorage and add each onto the page
    const tbody = document.getElementsByTagName("tbody")[0]
    tbody.textContent = ""
    let index = 1
    let streak = 0
    let streakContinue = true
    let prevLogDate = null

    logs.forEach(log => {
        const tr = document.createElement("tr")
        tr.id = `row-${index}`
        tr.innerHTML = `<td class="w-100px">${log.date}</td>`
        if (log.productivity_level < 3) {
            var color = 'red'
        } else if (log.productivity_level < 5) {
            var color = 'orange'
        } else if (log.productivity_level < 7) {
            var color = 'yellow'
        } else if (log.productivity_level < 9) {
            var color = 'lightgreen'
        } else {
            var color = 'lightblue'
        }
        tr.innerHTML += `<td class="w-100px" style="background-color:${color}">${log.productivity_level}</td>
                         <td class="w-400px">${log.text}</td>
                         <button onclick="editLog(${index})">Edit</button>`
        tbody.appendChild(tr);
        index++

        // Streak counter logic
        if (streakContinue) {
            let len = log.date.length
            let todayDate = Number(log.date.substring(len - 2, len))
            console.log(prevLogDate)
            if (prevLogDate == null) {
                prevLogDate = todayDate
                streak++
            } else if (todayDate == prevLogDate - 1) {
                streak++
                console.log("streak " + streak)
                prevLogDate = todayDate
            } else {
                streakContinue = false
            }
        }
        streak_counter.textContent = streak
    })
}

function editLog(index) {
    const tr = document.getElementById(`row-${index}`)
    editingDate = new Date(tr.children[0].textContent)
    productivity_slider.value = tr.children[1].textContent
    display_productivity.textContent = productivity_slider.value
    text_entry.value = tr.children[2].textContent
    editing = true
}