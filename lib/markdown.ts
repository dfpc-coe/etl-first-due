/**
 * Join remark lines, dropping the ones with nothing to say
 */
export function remarks(lines: Array<string | null>): string {
    return lines.filter((entry) => entry !== null).join('\n');
}

/** `Label: value` or null when there is no value */
export function line(label: string, value: string | null | undefined): string | null {
    return value ? `${label}: ${value}` : null;
}

/** A labelled multi-line block set apart by a blank line or null when there is no value */
export function block(label: string, value: string | null | undefined): string | null {
    return value ? `\n${label}:\n${value}` : null;
}
