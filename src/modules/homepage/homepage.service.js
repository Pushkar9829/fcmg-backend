const homepageRepository = require("./homepage.repository");
const bannerService = require("../banners/banner.service");
const offerService = require("../offers/offer.service");
const auditService = require("../audit/audit.service");

async function getPublic() {
  const config = await homepageRepository.getByKey("default");
  const [banners, offers] = await Promise.all([
    bannerService.listPublic({ placement: "home_hero" }),
    offerService.listActive(),
  ]);
  return {
    sections: config?.sections || [],
    isPublished: config?.isPublished ?? true,
    banners,
    offers,
  };
}

async function getAdmin() {
  return (
    (await homepageRepository.getByKey("default")) || {
      key: "default",
      sections: [],
      isPublished: true,
    }
  );
}

async function update(data, actor, meta = {}) {
  const before = await homepageRepository.getByKey("default");
  const config = await homepageRepository.upsert("default", {
    sections: data.sections || [],
    isPublished: data.isPublished !== undefined ? data.isPublished : true,
  });
  await auditService.log({
    actorId: actor._id,
    action: "HOMEPAGE_UPDATE",
    entity: "HomepageConfig",
    entityId: config._id,
    before: before ? before.toObject() : null,
    after: config.toObject(),
    ip: meta.ip,
  });
  return config;
}

module.exports = { getPublic, getAdmin, update };
