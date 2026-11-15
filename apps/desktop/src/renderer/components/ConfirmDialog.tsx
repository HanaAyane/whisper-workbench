import { useEffect, useRef, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { Glass } from '../Glass'

interface Props {
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel?: string
  danger?: boolean
  busy?: boolean
  onConfirm(): void
  onCancel(): void
}

/**
 * 壳内确认浮层：用 Glasswork 玻璃而非 OS 原生对话框（PRODUCT.md 承诺弹窗用玻璃）。
 * 焦点进入对话框、Tab 循环、Esc 取消、关闭后把焦点还给触发控件。
 */
export function ConfirmDialog({ title, children, confirmLabel, cancelLabel = '取消', danger, busy, onConfirm, onCancel }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const confirmButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    confirmButton.current?.focus()
    return () => previous?.focus()
  }, [])

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape' && !busy) {
      event.preventDefault()
      onCancel()
      return
    }
    if (event.key !== 'Tab') return
    const focusable = panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    if (!focusable || focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return <div className="modal-overlay" onKeyDown={onKeyDown}>
    <div className="modal-scrim" onClick={() => !busy && onCancel()} aria-hidden="true" />
    <Glass className="modal-panel">
      <div ref={panel} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body" className="modal-body">
        <div className={`modal-icon ${danger ? 'danger' : ''}`}><CircleAlert size={18} /></div>
        <h2 id="confirm-title">{title}</h2>
        <div id="confirm-body" className="modal-message">{children}</div>
        <div className="modal-actions">
          <button type="button" onClick={onCancel} disabled={busy}>{cancelLabel}</button>
          <button ref={confirmButton} type="button" className={danger ? 'danger-solid' : 'primary'} onClick={onConfirm} disabled={busy}>{confirmLabel}</button>
        </div>
      </div>
    </Glass>
  </div>
}
