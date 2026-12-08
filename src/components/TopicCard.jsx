export default function TopicCard({ title, sub, tag, onSelect }) {
    return (
        <button
            type="button"
            onClick={() => onSelect(title)}
            className="group min-h-[185px] w-full rounded-2xl border border-indigo-300/15 bg-gradient-to-br from-[#1b1838] to-[#152136] p-6 flex flex-col items-center justify-center text-center transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300/45 hover:from-[#241f4b] hover:to-[#1b2b47]"
        >
      <span className="mb-2.5 rounded-full border border-indigo-300/25 bg-indigo-300/15 px-3 py-0.5 text-xs font-medium text-mimic-violet">
        {tag}
      </span>
            <h2 className="text-2xl font-bold text-white mb-1">{title}</h2>
            <p className="text-sm text-slate-400">{sub}</p>
        </button>
    );
}