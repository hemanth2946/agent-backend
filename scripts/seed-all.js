import { MongoClient } from 'mongodb';

const draftContent = {
  works: [
    // DRAFT
    {"id":"draft-work-1","title":"A Clear Signal","slug":"a-clear-signal","client":"Client 01","category":"Campaign","cover":"/images/placeholders/commercial-photography.jpg","video":"/images/placeholders/work-preview.webm","challenge":"Make a new offer easy to understand.","idea":"Build the campaign around one striking image.","results":["Add campaign performance after reporting.","Add a verified audience or business outcome."],"featured":true,"order":1},
    // DRAFT
    {"id":"draft-work-2","title":"Made to Move","slug":"made-to-move","client":"Client 02","category":"Brand","cover":"/images/placeholders/interview-studio.jpg","video":"/images/placeholders/work-preview.webm","challenge":"Give a familiar category a fresh point of view.","idea":"Create a visual system that can flex across formats.","results":["Add campaign performance after reporting.","Add a verified audience or business outcome."],"featured":true,"order":2},
    // DRAFT
    {"id":"draft-work-3","title":"The Next Shift","slug":"the-next-shift","client":"Client 03","category":"Digital","cover":"/images/placeholders/interview-studio1.jpg","video":"/images/placeholders/work-preview.webm","challenge":"Explain a complex product in one clear line.","idea":"Put the product demo at the center of the story.","results":["Add campaign performance after reporting.","Add a verified audience or business outcome."],"featured":true,"order":3},
    // DRAFT
    {"id":"draft-work-4","title":"Out in the Open","slug":"out-in-the-open","client":"Client 04","category":"Film","cover":"/images/placeholders/studio-rental.jpg","video":"/images/placeholders/work-preview.webm","challenge":"Make a launch feel tangible.","idea":"Cut a short film around the moment the product earns its place.","results":["Add campaign performance after reporting.","Add a verified audience or business outcome."],"featured":true,"order":4},
    // DRAFT
    {"id":"draft-work-5","title":"Room for More","slug":"room-for-more","client":"Client 05","category":"Campaign","cover":"/images/placeholders/commercial-photography.jpg","video":"/images/placeholders/work-preview.webm","challenge":"Make a new offer easy to understand.","idea":"Build the campaign around one striking image.","results":["Add campaign performance after reporting.","Add a verified audience or business outcome."],"featured":false,"order":5},
    // DRAFT
    {"id":"draft-work-6","title":"The Everyday Edit","slug":"the-everyday-edit","client":"Client 06","category":"Brand","cover":"/images/placeholders/interview-studio.jpg","video":"/images/placeholders/work-preview.webm","challenge":"Give a familiar category a fresh point of view.","idea":"Create a visual system that can flex across formats.","results":["Add campaign performance after reporting.","Add a verified audience or business outcome."],"featured":false,"order":6},
    // DRAFT
    {"id":"draft-work-7","title":"Find Your Pace","slug":"find-your-pace","client":"Client 07","category":"Digital","cover":"/images/placeholders/interview-studio1.jpg","video":"/images/placeholders/work-preview.webm","challenge":"Explain a complex product in one clear line.","idea":"Put the product demo at the center of the story.","results":["Add campaign performance after reporting.","Add a verified audience or business outcome."],"featured":false,"order":7},
    // DRAFT
    {"id":"draft-work-8","title":"First Light","slug":"first-light","client":"Client 08","category":"Film","cover":"/images/placeholders/studio-rental.jpg","video":"/images/placeholders/work-preview.webm","challenge":"Make a launch feel tangible.","idea":"Cut a short film around the moment the product earns its place.","results":["Add campaign performance after reporting.","Add a verified audience or business outcome."],"featured":false,"order":8},
  ],
  services: [
    // DRAFT
    {"id":"draft-service-1","title":"Brand Strategy","icon":"Compass","description":"Find the one thing your audience needs to hear.","order":1},
    // DRAFT
    {"id":"draft-service-2","title":"Creative Campaigns","icon":"Spark","description":"Turn a sharp idea into a campaign people remember.","order":2},
    // DRAFT
    {"id":"draft-service-3","title":"Design Systems","icon":"Grid","description":"Give every touchpoint a recognizable visual language.","order":3},
    // DRAFT
    {"id":"draft-service-4","title":"Film & Photography","icon":"Frame","description":"Make the product impossible to scroll past.","order":4},
    // DRAFT
    {"id":"draft-service-5","title":"Digital Advertising","icon":"Target","description":"Find the formats and messages that earn attention.","order":5},
    // DRAFT
    {"id":"draft-service-6","title":"Social Creative","icon":"Signal","description":"Build repeatable ideas for a feed that moves fast.","order":6},
  ],
  clients: [
    // DRAFT
    {"id":"draft-client-1","name":"Client 01","logo":"/images/placeholders/client-1.svg","order":1},
    // DRAFT
    {"id":"draft-client-2","name":"Client 02","logo":"/images/placeholders/client-2.svg","order":2},
    // DRAFT
    {"id":"draft-client-3","name":"Client 03","logo":"/images/placeholders/client-3.svg","order":3},
    // DRAFT
    {"id":"draft-client-4","name":"Client 04","logo":"/images/placeholders/client-4.svg","order":4},
    // DRAFT
    {"id":"draft-client-5","name":"Client 05","logo":"/images/placeholders/client-5.svg","order":5},
    // DRAFT
    {"id":"draft-client-6","name":"Client 06","logo":"/images/placeholders/client-6.svg","order":6},
    // DRAFT
    {"id":"draft-client-7","name":"Client 07","logo":"/images/placeholders/client-7.svg","order":7},
    // DRAFT
    {"id":"draft-client-8","name":"Client 08","logo":"/images/placeholders/client-8.svg","order":8},
    // DRAFT
    {"id":"draft-client-9","name":"Client 09","logo":"/images/placeholders/client-9.svg","order":9},
    // DRAFT
    {"id":"draft-client-10","name":"Client 10","logo":"/images/placeholders/client-10.svg","order":10},
    // DRAFT
    {"id":"draft-client-11","name":"Client 11","logo":"/images/placeholders/client-11.svg","order":11},
    // DRAFT
    {"id":"draft-client-12","name":"Client 12","logo":"/images/placeholders/client-12.svg","order":12},
  ],
  testimonials: [
    // DRAFT
    {"id":"draft-testimonial-1","name":"Client contact 1","role":"Marketing Lead","company":"Client 01","quote":"They got to the heart of the brief fast.","photo":""},
    // DRAFT
    {"id":"draft-testimonial-2","name":"Client contact 2","role":"Brand Lead","company":"Client 02","quote":"The idea worked in every format we needed.","photo":""},
    // DRAFT
    {"id":"draft-testimonial-3","name":"Client contact 3","role":"Founder","company":"Client 03","quote":"The team made a tricky launch feel manageable.","photo":""},
    // DRAFT
    {"id":"draft-testimonial-4","name":"Client contact 4","role":"Creative Lead","company":"Client 04","quote":"We left with a clearer story and work we could use.","photo":""},
  ],
  team: [
    // DRAFT
    {"id":"draft-team-1","name":"Team Member 01","role":"Strategy Lead","photo":"/images/placeholders/team.svg","order":1},
    // DRAFT
    {"id":"draft-team-2","name":"Team Member 02","role":"Creative Director","photo":"/images/placeholders/team.svg","order":2},
    // DRAFT
    {"id":"draft-team-3","name":"Team Member 03","role":"Art Director","photo":"/images/placeholders/team.svg","order":3},
    // DRAFT
    {"id":"draft-team-4","name":"Team Member 04","role":"Producer","photo":"/images/placeholders/team.svg","order":4},
    // DRAFT
    {"id":"draft-team-5","name":"Team Member 05","role":"Copywriter","photo":"/images/placeholders/team.svg","order":5},
    // DRAFT
    {"id":"draft-team-6","name":"Team Member 06","role":"Media Lead","photo":"/images/placeholders/team.svg","order":6},
  ],
};

const client = new MongoClient(process.env.MONGO_URI);
try {
  await client.connect();
  const db = client.db(process.env.MONGO_DATABASE ?? 'agency');
  for (const [name, rows] of Object.entries(draftContent)) {
    await db.collection(name).bulkWrite(rows.map((row) => ({
      updateOne: {
        filter: name === 'works' ? { slug: row.slug } : { id: row.id },
        update: { $setOnInsert: row },
        upsert: true,
      },
    })));
    console.log(`${name}: ensured ${rows.length} draft records`);
  }
} finally {
  await client.close();
}
