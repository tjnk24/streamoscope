export const getRemainingShare = (progress: number) => (
    progress < 0.5
        ? 1 - (4 * (progress ** 3))
        : (((2 - (2 * progress)) ** 3) / 2)
);
