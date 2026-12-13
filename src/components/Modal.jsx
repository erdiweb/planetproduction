import { useEffect } from 'react'

const stack = []

export default function Modal({ title, onClose, wide, children }) {
  useEffect(() => {
    // Hanya modal paling atas yang ditutup dengan Escape.
    const self = {}
    stack.push(self)
    const onKey = (e) => e.key === 'Escape' && stack.at(-1) === self && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      stack.splice(stack.indexOf(self), 1)
    }
  }, [onClose])

  return (
    <div className="backdrop" onMouseDown={onClose}>
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon" aria-label="Tutup" onClick={onClose}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
