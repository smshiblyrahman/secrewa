import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

const MESSAGES_INDEX = 'messages';

@Injectable()
export class SearchService {
  private client: Client;

  constructor(private config: ConfigService) {
    this.client = new Client({
      node: this.config.get('ELASTICSEARCH_NODE', 'http://localhost:9200'),
    });
  }

  async indexMessage(messageId: string, chatId: string, senderId: string, content: string, sentAt: string) {
    await this.client.index({
      index: MESSAGES_INDEX,
      id: messageId,
      document: { messageId, chatId, senderId, content, sentAt },
    });
  }

  async searchMessages(chatId: string, q: string, userId: string, limit = 20) {
    const res = await this.client.search({
      index: MESSAGES_INDEX,
      query: {
        bool: {
          must: [
            { term: { chatId } },
            { match: { content: { query: q, fuzziness: 'AUTO' } } },
          ],
        },
      },
      size: limit,
      sort: [{ sentAt: 'desc' }],
    });
    const hits = (res.hits.hits || []).map((h) => ({ ...(h._source as object), id: h._id }));
    return { messages: hits };
  }

  async searchUsers(q: string, limit = 20) {
    const res = await this.client.search({
      index: 'users',
      query: { match: { displayName: { query: q, fuzziness: 'AUTO' } } },
      size: limit,
    });
    return { users: (res.hits.hits || []).map((h) => h._source) };
  }
}
