/** One quieter line beneath a tooltip's lead line, with a colour key where it names a drawn thing. */
export type TooltipRow = { color?: string; text: string };

type TooltipProps = {
    /** The lead line, drawn bold and in the page's monospace. */
    value: string;
    rows?: TooltipRow[];
    /**
     * Where the bubble's foot stands, in pixels within the nearest positioned ancestor. Left out, it
     * stands centred above that ancestor instead.
     */
    at?: { left: number; top: number };
    /** True where a reader is to be told what it says as it appears. */
    announced?: boolean;
};

/**
 * The bubble the app pops beside a thing being pointed at, on the first pointer event.
 *
 * It is lifted out of the page's flow, so nothing moves as it comes and goes.
 */
export function Tooltip({ value, rows = [], at, announced = false }: TooltipProps) {
    return (
        <div
            className={at ? 'tooltip tooltip--at-point' : 'tooltip tooltip--above'}
            style={at ? { left: at.left, top: at.top } : undefined}
            role={announced ? 'status' : undefined}
        >
            <div className="tooltip__value">{value}</div>
            {rows.map((row) => (
                <div className="tooltip__row" key={row.text}>
                    {row.color && <span className="tooltip__key" style={{ background: row.color }} />}
                    {row.text}
                </div>
            ))}
        </div>
    );
}
