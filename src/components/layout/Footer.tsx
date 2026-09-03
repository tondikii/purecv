import { motion } from 'motion/react'

export function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="border-t border-neutral-200/80 bg-white"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-8 text-xs text-neutral-400 xl:max-w-7xl 2xl:max-w-[1480px]">
        <span className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-neutral-900 text-[10px] font-bold text-white">
            PS
          </span>
          © {new Date().getFullYear()} Prosume
        </span>
      </div>
    </motion.footer>
  )
}
