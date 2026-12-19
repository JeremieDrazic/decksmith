/** Local Scryfall set symbol. The neighbouring set name or code supplies its label. */
export function EditionIcon({ code }: { code: string }) {
  return (
    <img
      src={`/prototype-sets/${code.toLowerCase()}.svg`}
      alt=""
      width={16}
      height={16}
      className="inline-block size-4 shrink-0 object-contain opacity-75 [.dark_&]:invert"
    />
  );
}
