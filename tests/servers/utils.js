export const random = (max, min = 0) => {
    return Math.floor(Math.random() * (max - min)) + min;
}

export const randomFloat = (max, min = 0) => {
    return Math.random() * (max - min) + min;
}

export const randomHexColor = (alpha = false) => {
    const r = random(256);
    const g = random(256);
    const b = random(256);
    const a = alpha ? random(256) : undefined;
    if (a !== undefined) {
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}${a.toString(16).padStart(2, '0')}`;
    }
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
