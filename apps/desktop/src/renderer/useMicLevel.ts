import { useEffect, useState } from 'react'

/** 人声频段：基频与共振峰都落在这里，之外是齿音和底噪。 */
const VOICE_MIN_HZ = 85
const VOICE_MAX_HZ = 8000

/**
 * 录音实时电平：把 MediaRecorder 的音轨接到 AnalyserNode，
 * 用 requestAnimationFrame 按对数频段取峰值，输出 0–1 的响度。
 * 只在录音时运行；停止或卸载时关闭 AudioContext 并断开节点。
 * 这是新建页的签名交互——电平条随真实声音起伏，不是装饰动画。
 */
export function useMicLevel(stream: MediaStream | null, active: boolean, bars = 16): number[] {
  const [levels, setLevels] = useState<number[]>(() => Array(bars).fill(0))

  useEffect(() => {
    if (!stream || !active) {
      setLevels(Array(bars).fill(0))
      return
    }
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Context) return
    const context = new Context()
    const analyser = context.createAnalyser()
    analyser.fftSize = 512
    analyser.smoothingTimeConstant = 0.72
    const source = context.createMediaStreamSource(stream)
    source.connect(analyser)
    const data = new Uint8Array(analyser.frequencyBinCount)
    let frame = 0
    let disposed = false

    // 对数分频，只覆盖人声频段。线性分频会把语音能量全塞进第一条，
    // 剩下十五条常年贴地——那不是电平表，是一根柱子加一片死区。
    const binHz = context.sampleRate / analyser.fftSize
    const ratio = VOICE_MAX_HZ / VOICE_MIN_HZ
    const bands = Array.from({ length: bars }, (_, i) => {
      const lo = Math.min(data.length - 1, Math.floor((VOICE_MIN_HZ * ratio ** (i / bars)) / binHz))
      const hi = Math.min(data.length - 1, Math.max(lo, Math.ceil((VOICE_MIN_HZ * ratio ** ((i + 1) / bars)) / binHz) - 1))
      return [lo, hi] as const
    })

    const tick = () => {
      if (disposed) return
      analyser.getByteFrequencyData(data)
      const next: number[] = []
      for (const [lo, hi] of bands) {
        // 取峰值而非均值：电平表要跟着最响的那一下走。
        let peak = 0
        for (let j = lo; j <= hi; j += 1) peak = Math.max(peak, data[j])
        next.push(Math.min(1, (peak / 255) * 1.35))
      }
      setLevels(next)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      source.disconnect()
      void context.close().catch(() => {})
      setLevels(Array(bars).fill(0))
    }
  }, [stream, active, bars])

  return levels
}
