/* =====================================================================
   MUSEUM OF US — ALL MUSEUM CONTENT LIVES IN THIS ONE FILE
   =====================================================================
   • Edit text between the `backticks` or "quotes". Keep the comma at the
     end of each line. *Asterisks* make italics.
   • Leave a field empty ("") and it is simply not shown.
   • To add an exhibit, copy one { ... } block, give it a new id, and
     point "image" at a file in assets/images/...
   • Order matters: exhibits appear on the walls in the order listed.
   • Paths must not start with "/" (keep them like "assets/...") so the
     site works on GitHub Pages.

   Exhibit fields
     id           unique name, no spaces
     section      "artwork", "photovoice", or "objects" (the Artifacts room)
     contributor  name on the label
     title        short label title
     week         (artwork) syllabus week
     image        photo file
     imageAlt     short description for screen readers
     caption      the contributor's caption
     source       source credit (shown small, under the caption)
     sourceLink   link for the source
     video        .mp4 file. In Artifacts, it plays on a projection screen.
     music        song title
     musicNote    why the song matters
     musicLink    link to listen
   ===================================================================== */

window.MUSEUM_DATA = {

  site: {
    title: "Museum of Us",
    subtitle: "A collection of our art, our things, and what we have learned.",
    creators: ["Diya Shah", "Chinasa Iheagwara", "Nike Oladapo-Ekundayo", "Angel Rivera", "Brooke Schiano-Gonzalez"],
    credits: ["Professor Shana L. Redmond", "Teaching Assistant Ateeyah Abdul-Wasi"],
  },

  // Photo shown through the window in the middle room (landscape works best).
  windowImage: "assets/images/columbia-window.jpg",

  sections: [
    { id: "artwork", title: "Artwork" },
    { id: "photovoice", title: "Photovoice" },
    { id: "objects", title: "Artifacts" },
  ],

  exhibits: [

    /* ===== ARTWORK ===== */
    {
      id: "art-chinasa",
      section: "artwork",
      contributor: "Chinasa",
      title: "Minority Myths",
      week: "Minority Myths",
      image: "assets/images/artwork/chinasa-tile.jpg",
      imageAlt: "Painted tile of a dark brown hand and a lighter brown hand shaking, over “a problem, Du Bois 1903” on orange and “a solution, Prashad 2000” on green.",
      caption: `Model Minority Myth and Prashad's answer.

Hand on the left represents dubois question “of how does it feel to be a problem.” Hand on the right represents Prashad's question on “how does it feel to be a solution.” The handshake emphasizes the solidarity Prashad stressed between black and brown people.`,
    },
    {
      id: "art-diya",
      section: "artwork",
      contributor: "Diya Shah",
      title: "A Seat at the Feast",
      week: "Diversity Tales",
      image: "assets/images/artwork/diya-poem.jpg",
      imageAlt: "Poem poster reading “A seat at the feast / The same hands still hold the keys / Who gets to come home?” above a drawing of a long dinner table.",
      caption: `“A seat at the feast” sounds welcoming at first. There is food, a place to sit, and an invitation to be included. But being fed at someone else’s table can also mean being treated like an animal, expected to be grateful for whatever is offered without questioning who owns the house. The word “seat” makes that inclusion feel small. There is room for someone to sit, but how much say do they actually have? In “Diversity,” Melamed discusses how ideas of progress continue to separate people into desirable and undesirable groups. The feast follows that same logic because someone still gets to decide who deserves an invitation. “The same hands still hold the keys” makes that control clearer. “Still” suggests that even after more people have been welcomed, power hasn’t moved. The guests depend on the people who can open the door or lock them out. This connects to the beginning of Walcott’s “The End of Diversity,” which questions the continued promise of diversity when it hasn’t produced the changes needed for racial justice. “Who gets to come home?” brings that problem into something familiar. After everyone eats and the feast ends, who gets to stay? Who has to wait to be invited back? The question leaves open whether being welcomed ever meant belonging.`,
    },
    {
      id: "art-brooke",
      section: "artwork",
      contributor: "Brooke Schiano-Gonzalez",
      title: "Anger Asks Who Did This",
      week: "Rage",
      image: "assets/images/artwork/brooke-poem.jpg",
      imageAlt: "Poster reading “Anger asks who did this / Rage asks who built it / Keep your fire for the walls” above a drawing of a flame inside a broken brick wall.",
      caption: `"Anger asks who did this" begins with the person. Anger is separate from rage, in which anger is aimed at events and people, whereas rage, which is aimed at facts, power, and systems. This first line also echoes how Serena Williams was fined for her outburst and framed as an "angry Black woman" losing control. The response stayed on her behavior and not on the conditions around it. "Rage asks who built it" raises the magnitude of the interrogation from person to structure. Rage becomes political when it regards structural causes and not just individual perpetrators, and the brick wall in the graphic stands for those causes. "Keep your fire for the walls" draws on Audre Lorde's "The Uses of Anger" and Myisha Cherry's idea of Lordean rage. Lorde describes anger as a powerful source of energy when it is focused with precision, and Cherry describes a rage that destroys structures and not people. "Keep" is also a significant choice because Soraya Chemaly and Darlene Clark Hine show how women, especially Black women, have been taught to swallow their anger, and suppression harms health. Keeping the fire means holding it and aiming it. The flame in the breach shows what this rage looks like when it targets the wall, and the people stay safe. The title of Rage Against the Machine's album is directional in the same way, toward a system and not a single person.`,
      music: `Dúo Dinámico "Resistiré"`,
      musicNote: `This is a spanish song that I remember being in playlists that my dad and Sami’s dad would make for our cooking and dinner gatherings, it is also about resisting with the support of others and became an anthem of solidarity in Spain.`,
      musicLink: "https://www.youtube.com/results?search_query=D%C3%BAo+Din%C3%A1mico+Resistir%C3%A9",
    },
    {
      id: "art-nike",
      section: "artwork",
      contributor: "Nike",
      title: "Bounded Body",
      week: "Reproduction",
      image: "assets/images/artwork/nike-tile.jpg",
      imageAlt: "Painted tile of a brown-skinned figure with chained hands and red handprints, bordered by the words Reproductive Justice, Bodily Autonomy, and Public Safety.",
      caption: `[Bounded Body. Acrylic on Concrete Slab.] For this painting, I specifically drew on our readings of Khiara Bridges' "Deploying Death" and Antonia Hernandez's "Chicanas and the Issue of Involuntary Sterilization."

Bridges examines how abortion care is a public safety issue, particularly for Black women, over which the criminal justice system has given itself dominion. Hernandez cites the historical cases of forced sterilization committed against Chicano women. Together, these texts inform how Black and Brown people are systemically denied bodily autonomy at the hands of institutional powers.

I painted a brown-skinned, ungendered figure, whose hands are chained, representing the many BIPOC who struggle for care and safety. Red handprints mark their torso, signifying the hands of those in power, who've metaphorically and physically grabbed and prodded at their bodies by controlling their reproductive rights. The concrete slab tile was an intentional canvas: it reflects the resilience of RJ efforts despite the fragility of reproductive rights in the courts.

Reproductive Justice would mean the complete destruction of such chains, allowing claims to bodily autonomy, ensuring public safety, and wiping the marks of those who subjugate marginalized groups. It means going beyond securing individual rights and fostering a collective power to influence reproductive decisions.`,
    },

    /* ===== PHOTOVOICE ===== */
    {
      id: "photo-diya",
      section: "photovoice",
      contributor: "Diya Shah",
      title: "Friday Bhajans at St. Paul’s Chapel",
      image: "assets/images/photovoice/diya-photovoice.jpg",
      imageAlt: "Students seated on the floor in prayer during a bhajan gathering in a brick-vaulted chapel room lit by chandeliers.",
      caption: `Friday bhajans hosted by Columbia’s Hindu Students’ Organization at St. Paul’s Chapel, where we gather in prayer and devotion. A weekly space to reconnect with our faith and find a sense of home within campus life.`,
      source: `Kurien, Prema A. *A Place at the Multicultural Table: The Development of an American Hinduism*. Rutgers University Press, 2007.`,
    },
    {
      id: "photo-chinasa",
      section: "photovoice",
      contributor: "Chinasa",
      title: "Family at MIT Sloan Graduation",
      image: "assets/images/photovoice/chinasa-photovoice.jpg",
      imageAlt: "A family posing outdoors at a university graduation: a graduate in cap and gown holding a red diploma folder, with family members beside him.",
      caption: `A picture of my family and me, taken at my dad's graduation from MIT Sloan School of Management. This photo emphasizes the importance of familial support and higher education in my family. Prashad's problem vs solution complicates this photo. My mom is a nephrologist, and my Dad is a cybersecurity expert. Prashad's solution referred to Asian Americans, but at the same time white neoconservatives would use my family as a solution to the “problem” of Black Americans. They have found relative success in America, and neoconservatives could make the argument: if they “made it,” what is stopping other black Americans from doing the same?`,
      music: "Flavour - Levels (Official Video)",
      musicNote: `A song by Igbo songwriter Flavour. It blends Nigerian pidgin with the Igbo language and praises those who have wealth and use it to help others. It represents the importance of community and cultural identity within the Igbo community.`,
      musicLink: "https://www.youtube.com/results?search_query=Flavour+Levels+Official+Video",
    },
    {
      id: "photo-nike",
      section: "photovoice",
      contributor: "Nike",
      title: "Morningside Art Exchange",
      image: "assets/images/photovoice/nike-photovoice.jpg",
      imageAlt: "An artist kneeling beside a plastic sheet covered with painted boxes, spray paint cans, and art supplies on a lawn.",
      caption: `A picture taken of an artist at the annual “Morningside Art Exchange” (MAE). MAE is a grassroots art initiative centered on community, passion over profit, and empowerment for creatives. The Art Exchange invites participants from across Morningside Heights, Harlem, and the Upper West Side, dismantling barriers between Columbia students and the neighborhood we inhabit.`,
    },
    {
      id: "photo-angel",
      section: "photovoice",
      contributor: "Angel Rivera",
      title: "Chalk Drawings at Delaney Hall",
      image: "assets/images/photovoice/angel-photovoice.jpg",
      imageAlt: "Children’s chalk drawings on an asphalt driveway in front of a fenced gate, with spray-painted concrete barriers behind.",
      caption: `Photo taken at Delaney Hall, NJ on Monday Dec 7th, 2026 by myself. The image depicts children’s chalk drawings on the asphalt driveway leading up to the double barbed wired fence to enter the concentration center. On the concrete roadblocks/supports there are several anti-ICE spray tags including “WARSAW 2 GAZA RESISTING IS A MITZVA” and “ICE OUT”. This was taken at the end of my visit, after a cloud of mace was sprayed on people and 72 hours after the beginning of the second hunger strike by detainees inside Delaney Hall.`,
    },
    {
      id: "photo-brooke",
      section: "photovoice",
      contributor: "Brooke Schiano-Gonzalez",
      title: "A Best Friend’s Hat",
      image: "assets/images/photovoice/brooke-photovoice.jpg",
      imageAlt: "Two friends wearing baseball caps taking a selfie in a school hallway.",
      caption: `This photo represents standing out in a community and relying on the support of those around you to feel a sense of belonging, even if artificial. In my middle school, wearing any type of hats was banned. However, due to my Alopecia, I felt secluded from other students because I was bald and so I wore wigs and got permission for hats. On this day, my best friend came to school wearing a hat to make me feel like I didn’t stand out because of that and it truly made a difference in how someone can go from feeling alone to feeling overwhelmingly advocated for.`,
      source: `Yosso, Tara J. “Whose Culture Has Capital? A Critical Race Theory Discussion of Community Cultural Wealth.” *Race Ethnicity and Education*, vol. 8, no. 1, 2005, pp. 69–91, https://www.tandfonline.com/doi/full/10.1080/1361332052000341006`,
    },

    /* ===== ARTIFACTS (section "objects") =====
       The 3rd one stands at the far wall; its video plays on the screen beside it. */
    {
      id: "object-chinasa",
      section: "objects",
      contributor: "Chinasa",
      title: "Isiagu: A Traditional Igbo Shirt",
      image: "assets/images/objects/chinasa-object.jpg",
      imageAlt: "A red short-sleeved shirt printed with large lion-head medallions, hanging on a door.",
      caption: `A picture of a traditional Igbo shirt called isiagu. The shirt’s meaning is situational. Depending on the occasion, it can symbolize royalty and respect. Beyond rank, it indicates the wearer is Igbo, cementing their identity and signifying belonging. The lions symbolize strength, bravery, and nobility.`,
      source: `Madukasi, Francis Chuks. "The Symbolism of Isi-agu Attire: Monsignor Martin Maduka in Perspective." *Nnadiebube Journal of Philosophy*, vol. 2, no. 1, 2018, pp. 14–35, ezenwaohaetorc.org/journals/index.php/NJP/article/view/329.`,
      sourceLink: "https://ezenwaohaetorc.org/journals/index.php/NJP/article/view/329",
    },
    {
      id: "object-nike",
      section: "objects",
      contributor: "Nike",
      title: "Childhood Cultural Wear",
      image: "assets/images/objects/nike-object.jpg",
      imageAlt: "Two childhood photos side by side: a toddler in blue patterned Yoruba attire, and a toddler in a lavender dress with hair styled in beads.",
      caption: `Two pictures of me as a child, repping my various forms of cultural wear. The left features me dressed in my Dad’s traditional Yoruba Nigerian attire. The right features me with my hair styled in beads, a significant symbol of my Black haircare experience growing up.`,
      source: `Nkimbeng, Manka et al. “The Person Beneath the Hair: Hair Discrimination, Health, and Well-Being.” Health equity vol. 7,1 406-410. 2 Aug. 2023, doi:10.1089/heq.2022.0118`,
      sourceLink: "https://doi.org/10.1089/heq.2022.0118",
      music: "Fela Kuti - Let’s Start",
      musicLink: "https://www.youtube.com/results?search_query=Fela+Kuti+Let%27s+Start",
    },
    {
      id: "object-diya",
      section: "objects",
      contributor: "Diya Shah",
      title: "A Packet of Bindis",
      image: "assets/images/objects/diya-object.jpg",
      imageAlt: "Nine sheets of colorful decorative bindis arranged in a grid.",
      caption: `A packet of bindis connects everyday moments of getting ready with memories of my mother. Each small dot carries a meaning shaped by the person who wears it and the stories they pass on.`,
      video: "assets/videos/objects/diya-object-video.mp4",
    },
    {
      id: "object-angel",
      section: "objects",
      contributor: "Angel Rivera",
      title: "My Grandmother’s Shawl",
      image: "assets/images/objects/angel-object.jpg",
      imageAlt: "A long woven shawl with floral borders and images of the Virgin of Guadalupe.",
      caption: `Image is of my grandmother’s shawl featuring religious iconography, specifically La Virgen de Guadalupe. It is a symbol of maternal/feminine protection from both the natural elements but also of other such dangers one may encounter. I stole it from my grandmother’s closet before returning to Columbia this fall, perhaps in the hope of protecting me whenever I were to wear it. I last wore it in the bitter cold this past Monday when I visited Delaney Hall. It now smells slightly of mace and of the carceral state.`,
      source: `Lara, Irene. “Tonanlupanisma: Re-Membering Tonantazin-Guadalupe in Chicana Visual Art”. Aztlan: A Journal of Chicano Studies. Aztlán (2008) 33 (2): 61–90. https://doi.org/10.1525/azt.2008.33.2.61`,
      music: "Cuando Dos Almas Se Quieren - Los Caminantes",
      musicLink: "https://www.youtube.com/results?search_query=Los+Caminantes+Cuando+Dos+Almas+Se+Quieren",
    },
    {
      id: "object-brooke",
      section: "objects",
      contributor: "Brooke Schiano-Gonzalez",
      title: "A Scrapbook for Sami",
      image: "assets/images/objects/brooke-object.jpg",
      imageAlt: "A hand holding an open scrapbook page with photos of friends and the words “My life is so amazing.”",
      caption: `This item is a picture of a scrapbook I made for one of my first friends in my hometown, Sami, who I became closer with over time when we founded our middle school’s Hispanic club together and through that had to plan ways of celebrating culture and the differences between how people with shared culture are raised. Through this, we introduced our families and started spending holidays together, and I love that we didn’t just fall into this community, but we built the sense of belonging by meshing our lives together over our culture and stories.`,
      source: `Yosso, Tara J. “Whose Culture Has Capital? A Critical Race Theory Discussion of Community Cultural Wealth.” *Race Ethnicity and Education*, vol. 8, no. 1, 2005, pp. 69–91, https://www.tandfonline.com/doi/full/10.1080/1361332052000341006`,
    },
  ],
};
