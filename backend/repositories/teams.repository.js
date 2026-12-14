import { prisma } from "../db/prisma.js";

export const create = (data) =>
  prisma.team.create({
    data: {
      name: data.name,
      description: data.description,
      areaId: data.areaId,
      leaderId: data.leaderId,
      members: {
        create: data.memberIds.map((volunteerId) => ({
          volunteerId,
        })),
      },
    },
    include: {
      area: true,
      leader: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      members: {
        include: {
          volunteer: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              skills: {
                include: {
                  skill: true,
                },
              },
            },
          },
        },
      },
    },
  });

export const findAll = () =>
  prisma.team.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      area: true,
      leader: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      members: {
        include: {
          volunteer: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              skills: {
                include: {
                  skill: true,
                },
              },
            },
          },
        },
      },
    },
  });

export const findById = (id) =>
  prisma.team.findUnique({
    where: {
      id,
    },
    include: {
      area: true,
      leader: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      members: {
        include: {
          volunteer: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              skills: {
                include: {
                  skill: true,
                },
              },
            },
          },
        },
      },
    },
  });

export const update = (id, data) =>
  prisma.team.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && {
        description: data.description,
      }),
      ...(data.areaId !== undefined && { areaId: data.areaId }),
      ...(data.leaderId !== undefined && { leaderId: data.leaderId }),
      ...(data.status !== undefined && { status: data.status }),
    },
    include: {
      area: true,
      leader: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      members: {
        include: {
          volunteer: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              skills: {
                include: {
                  skill: true,
                },
              },
            },
          },
        },
      },
    },
  });

export const updateMembers = (id, memberIds) =>
  prisma.team.update({
    where: { id },
    data: {
      members: {
        deleteMany: {},
        create: memberIds.map((volunteerId) => ({
          volunteerId,
        })),
      },
    },
    include: {
      area: true,
      leader: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      members: {
        include: {
          volunteer: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              skills: {
                include: {
                  skill: true,
                },
              },
            },
          },
        },
      },
    },
  });
