import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface Props {
  value: string
  onChange(value: string): void
  options: SelectOption[]
  disabled?: boolean
  /** 供读屏与测试定位；调用点原来写在 <select> 上的 aria-label 照搬过来。 */
  'aria-label'?: string
  /** 没有匹配项时显示的占位文字。 */
  placeholder?: string
  className?: string
  id?: string
}

/**
 * 自绘下拉。原生 <select> 的弹出层由系统绘制，CSS 管不到它——
 * 实测浅色主题下选中项仍是 Windows 系统蓝 rgb(25,103,210)，
 * 而 getComputedStyle 却报作者的紫色，只有量像素才看得出来。
 * 这里用 listbox 模式自己画，配色完全跟随主题，同时保留完整键盘与读屏行为：
 * ↑↓ 移动、Home/End 首尾、Enter/Space 选定、Esc 关闭、输入字符快速跳转。
 */
export function Select({
  value, onChange, options, disabled, placeholder, className, id,
  'aria-label': ariaLabel,
}: Props) {
  const autoId = useId()
  const listId = `${id ?? autoId}-list`
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [placement, setPlacement] = useState<'below' | 'above'>('below')
  const [maxHeight, setMaxHeight] = useState(280)
  const [rect, setRect] = useState({ left: 0, width: 0, top: 0, bottom: 0 })
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const typeahead = useRef({ text: '', at: 0 })

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined

  const close = useCallback((restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) buttonRef.current?.focus()
  }, [])

  // 列表渲染到 body 上的浮层里：页面容器普遍 overflow:hidden，
  // 留在原地会被裁掉（工作台导出条紧贴窗口底部尤其明显）。
  // 因此位置用 fixed + 触发器实测坐标，随滚动/尺寸变化重新对齐。
  const measure = useCallback(() => {
    const box = buttonRef.current?.getBoundingClientRect()
    if (!box) return
    const below = window.innerHeight - box.bottom - 8
    const above = box.top - 8
    const next = below < 200 && above > below ? 'above' : 'below'
    setPlacement(next)
    setMaxHeight(Math.max(120, Math.min(280, next === 'below' ? below : above)))
    setRect({ left: box.left, width: box.width, top: box.bottom + 4, bottom: window.innerHeight - box.top + 4 })
  }, [])

  useLayoutEffect(() => {
    if (open) measure()
  }, [open, measure])

  // 打开时把当前项设为活动项。
  useEffect(() => {
    if (!open) return
    const index = selectedIndex >= 0 ? selectedIndex : options.findIndex((option) => !option.disabled)
    setActive(Math.max(0, index))
  }, [open, selectedIndex, options])

  // 只滚动列表自身。scrollIntoView 会连带滚动祖先容器，
  // 触发下面的 scroll 关闭逻辑，列表刚打开就自己关掉。
  useEffect(() => {
    if (!open) return
    const list = listRef.current
    const item = list?.querySelector<HTMLElement>(`[data-index="${active}"]`)
    if (!list || !item) return
    const top = item.offsetTop
    const bottom = top + item.offsetHeight
    if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
  }, [open, active])

  // 点击外部关闭。浮层在 body 上，不在 rootRef 内，要一并放行。
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (rootRef.current?.contains(target) || listRef.current?.contains(target)) return
      close(false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [open, close])

  // 外部滚动与窗口变化时重新对齐；触发器被滚出视口则关闭。
  useEffect(() => {
    if (!open) return
    const onScroll = (event: Event) => {
      if (listRef.current?.contains(event.target as Node)) return
      const box = buttonRef.current?.getBoundingClientRect()
      if (!box || box.bottom < 0 || box.top > window.innerHeight) { close(false); return }
      measure()
    }
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [open, close, measure])

  function step(from: number, delta: number) {
    let next = from
    for (let i = 0; i < options.length; i += 1) {
      next = (next + delta + options.length) % options.length
      if (!options[next].disabled) return next
    }
    return from
  }

  function commit(index: number) {
    const option = options[index]
    if (!option || option.disabled) return
    onChange(option.value)
    close()
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (disabled) return
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        setOpen(true)
      }
      return
    }
    switch (event.key) {
      case 'ArrowDown': event.preventDefault(); setActive((i) => step(i, 1)); return
      case 'ArrowUp': event.preventDefault(); setActive((i) => step(i, -1)); return
      case 'Home': event.preventDefault(); setActive(step(options.length - 1, 1)); return
      case 'End': event.preventDefault(); setActive(step(0, -1)); return
      case 'Enter': case ' ': event.preventDefault(); commit(active); return
      case 'Escape': event.preventDefault(); event.stopPropagation(); close(); return
      case 'Tab': close(false); return
      default: break
    }
    // 首字母快速跳转：700ms 内连续输入累积成前缀。
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now()
      const buffer = now - typeahead.current.at < 700 ? typeahead.current.text + event.key : event.key
      typeahead.current = { text: buffer, at: now }
      const query = buffer.toLowerCase()
      const match = options.findIndex((option) => !option.disabled && option.label.toLowerCase().startsWith(query))
      if (match >= 0) setActive(match)
    }
  }

  return (
    <div className={`select ${open ? 'open' : ''} ${className ?? ''}`} ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        id={id}
        className="select-trigger"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={onKeyDown}
      >
        <span className={`select-value ${selected ? '' : 'placeholder'}`}>
          {selected?.label ?? placeholder ?? ''}
        </span>
        <ChevronDown size={14} className="select-arrow" aria-hidden="true" />
      </button>
      {open && createPortal(
        <div
          className={`select-list ${placement}`}
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          style={{
            maxHeight,
            left: rect.left,
            width: rect.width,
            ...(placement === 'below' ? { top: rect.top } : { bottom: rect.bottom }),
          }}
          onKeyDown={onKeyDown}
        >
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${listId}-${index}`}
              data-index={index}
              data-value={option.value}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              className={`select-option ${index === active ? 'active' : ''} ${option.value === value ? 'selected' : ''} ${option.disabled ? 'disabled' : ''}`}
              onPointerEnter={() => !option.disabled && setActive(index)}
              onClick={() => commit(index)}
            >
              <span className="select-option-label">{option.label}</span>
              {option.value === value && <Check size={13} aria-hidden="true" />}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  )
}