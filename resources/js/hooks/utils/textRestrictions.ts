export function allowNameText(value: string) {
    return value.replace(/[^a-zA-Z\s'-]/g, '');
}
export function allowNumbersOnly(value: string) {
    return value.replace(/\D/g, '');
}
export const removeEmojis = (value: string) => {
    return value.replace(
        /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu,
        '',
    );
};
