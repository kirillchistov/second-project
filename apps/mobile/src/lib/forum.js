import { request } from '@/lib/api';
export function listTopics(opts = {}) {
    const query = new URLSearchParams();
    if (opts.question)
        query.set('question', opts.question);
    if (opts.cursor)
        query.set('cursor', opts.cursor);
    const qs = query.toString();
    return request('GET', `/v1/forum/topics${qs ? `?${qs}` : ''}`);
}
export function getTopic(id, cursor) {
    return request('GET', `/v1/forum/topics/${id}${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`);
}
export async function createTopic(input) {
    return (await request('POST', '/v1/forum/topics', input)).topic.id;
}
export function replyTo(topicId, body) {
    return request('POST', `/v1/forum/topics/${topicId}/posts`, { body });
}
export function editPost(postId, body) {
    return request('PATCH', `/v1/forum/posts/${postId}`, { body });
}
export function deletePost(postId) {
    return request('DELETE', `/v1/forum/posts/${postId}`);
}
/** «5 мин назад», «вчера», «12 окт» — для списка тем и сообщений */
export function relativeTime(iso, now) {
    const at = new Date(iso);
    const minutes = Math.round((now.getTime() - at.getTime()) / 60000);
    if (minutes < 1)
        return 'только что';
    if (minutes < 60)
        return `${minutes} мин назад`;
    const hours = Math.round(minutes / 60);
    if (hours < 24)
        return `${hours} ч назад`;
    if (hours < 48)
        return 'вчера';
    return at.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}
