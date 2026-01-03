import { useState, useEffect } from "react";
import "./focus-log.css"

function getKey(date) {
    const today = date.toISOString().split("T")[0];
    return `focuslog-${today}`;
}

export default function FocusLog() {
    const [editing, setEditing] = useState(false)
    const [editingDate, setEditingDate] = useState(new Date())
    const [productivity, setProductivity] = useState(5)
    const [logs, setLogs] = useState([])
    const [text, setText] = useState('')
    const [streak, setStreak] = useState(0)

    useEffect(() => {
        loadLogs()
    }, [])

    function saveLog(date) {
        if (text.trim() === "") {
            alert("Are you sure to save an empty log?")
            return
        }

        const entry = {
            text: text,
            productivity_level: productivity,
            date: date.toISOString().split("T")[0]
        };

        localStorage.setItem(
            getKey(date),
            JSON.stringify(entry)
        )

        if (editing) {
            setEditing(false)
        }

        setProductivity(5)
        setText("")
        alert("Saved")

        // refresh logs and streak
        loadLogs()
    }

    function loadLogs() {
        const collected = []
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i)
            if (key && key.startsWith("focuslog-")) {
                const entry = JSON.parse(localStorage.getItem(key))
                collected.push(entry)
            }
        }

        // compute streak from collected logs (sorted by date desc)
        const sorted = [...collected].sort((a, b) => b.date.localeCompare(a.date))
        let computedStreak = 0
        if (sorted.length > 0) {
            computedStreak = 1
            let lastDate = new Date(sorted[0].date)
            for (let i = 1; i < sorted.length; i++) {
                const currentDate = new Date(sorted[i].date)
                const diffDays = Math.round((lastDate - currentDate) / (1000 * 60 * 60 * 24))
                if (diffDays === 1) {
                    computedStreak++
                    lastDate = currentDate
                } else {
                    break
                }
            }
        }

        setLogs(collected)
        setStreak(computedStreak)
    }

    function editLog(index) {
        const log = logs[index]
        setEditingDate(new Date(log.date))
        setText(log.text)
        setProductivity(Number(log.productivity_level))
        setEditing(true)
    }

    function handleSaveClick() {
        saveLog(editing ? editingDate : new Date())
    }

    return (
        <main>
            <h2 className="mb-50px">Nav's Entry Logger</h2>
            <textarea
                rows="4"
                id="text_entry"
                placeholder="What did I work on today?"
                value={text}
                onChange={e => setText(e.target.value)}
            ></textarea>

            <div className="slider">
                <input
                    type="range"
                    min="0"
                    max="10"
                    value={productivity}
                    id="productivity_slider"
                    onChange={e => setProductivity(Number(e.target.value))}
                />
                <p id="display_productivity">{productivity}</p>
            </div>

            <button id="save_btn" onClick={handleSaveClick}>Save</button>

            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Productivity</th>
                        <th>Log</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody id="log_table">
                    {logs.map((log, index) => {
                        const p = Number(log.productivity_level)
                        let color = 'lightblue'
                        if (p < 3) color = 'red'
                        else if (p < 5) color = 'orange'
                        else if (p < 7) color = 'yellow'
                        else if (p < 9) color = 'lightgreen'

                        return (
                            <tr id={`row-${index + 1}`} key={index}>
                                <td className="w-100px">{log.date}</td>
                                <td className="w-100px" style={{ backgroundColor: color }}>{p}</td>
                                <td className="w-400px">{log.text}</td>
                                <td><button onClick={() => editLog(index)}>Edit</button></td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>

            <h3>Streak: {streak}</h3>
        </main>
    )
}