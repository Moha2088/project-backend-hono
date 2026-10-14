export function getToken(headerValue: string){
    return headerValue
        .split(" ")[1]
}