import { BlobServiceClient } from '@azure/storage-blob';

/** One JSON blob per backup; ETags stop two devices overwriting each other. */
export function blobStore(connectionString, containerName = 'backups') {
  const container = BlobServiceClient.fromConnectionString(connectionString).getContainerClient(containerName);
  let ready;
  const blob = async (id) => {
    ready ??= container.createIfNotExists().catch((error) => {
      ready = undefined;
      throw error;
    });
    await ready;
    return container.getBlockBlobClient(`${id}.json`);
  };

  return {
    async read(id) {
      try {
        const client = await blob(id);
        const response = await client.download();
        const chunks = [];
        for await (const chunk of response.readableStreamBody) chunks.push(chunk);
        return { record: JSON.parse(Buffer.concat(chunks).toString('utf8')), etag: response.etag };
      } catch (error) {
        if (error.statusCode === 404) return null;
        throw error;
      }
    },
    async write(id, record, etag) {
      const text = JSON.stringify(record);
      try {
        await (await blob(id)).upload(text, Buffer.byteLength(text), {
          conditions: etag ? { ifMatch: etag } : { ifNoneMatch: '*' },
          blobHTTPHeaders: { blobContentType: 'application/json' },
          metadata: { version: String(record.version), updated: record.updatedAt },
        });
        return true;
      } catch (error) {
        if (error.statusCode === 409 || error.statusCode === 412) return false;
        throw error;
      }
    },
    async remove(id) {
      await (await blob(id)).deleteIfExists({ deleteSnapshots: 'include' });
    },
  };
}
