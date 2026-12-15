
const categoryService = require(
    "../services/categoryService"
);

// ============================================
// DAFTAR ERROR KATEGORI
// ============================================

const CATEGORY_ERRORS = Object.freeze({

    CATEGORY_NOT_FOUND: {

        status: 404,

        message:
            "Kategori tidak ditemukan."

    },

    CATEGORY_ALREADY_EXISTS: {

        status: 409,

        message:
            "Kategori dengan nama dan tipe tersebut sudah tersedia."

    },

    CATEGORY_IN_USE: {

        status: 409,

        message:
            "Kategori masih digunakan oleh transaksi atau anggaran."

    },

    CATEGORY_TYPE_IN_USE: {

        status: 409,

        message:
            "Tipe kategori tidak dapat diubah karena masih digunakan oleh transaksi atau anggaran."

    }

});

// ============================================
// PENANGANAN ERROR KATEGORI
// ============================================

function handleCategoryError(
    error,
    res,
    next
) {

    const knownError = Object.hasOwn(

        CATEGORY_ERRORS,

        error.code

    )

        ? CATEGORY_ERRORS[error.code]

        : null;

    if (
        knownError &&
        error.status === knownError.status
    ) {

        return res.status(knownError.status).json({

            success: false,

            message: knownError.message,

            code: error.code

        });
    }

    // Error yang tidak dikenal diteruskan
    // ke global error handler.

    return next(error);
}

// ============================================
// TAMBAH KATEGORI
// POST /api/categories
// ============================================

async function createCategory(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            name,
            type
        } = req.validatedData;

        const category =
            await categoryService.createCategory(

                userId,

                {
                    name,
                    type
                }

            );

        return res.status(201).json({

            success: true,

            message:
                "Kategori berhasil ditambahkan.",

            data: category

        });

    } catch (error) {

        return handleCategoryError(

            error,

            res,

            next

        );
    }
}

// ============================================
// LIHAT DAFTAR, CARI, DAN FILTER KATEGORI
// GET /api/categories
// ============================================

async function getCategories(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            q,
            type
        } = req.validatedData;

        const categories =
            await categoryService.getCategories(

                userId,

                {
                    q,
                    type
                }

            );

        return res.status(200).json({

            success: true,

            message:
                categories.length === 0

                    ? "Tidak ada kategori yang ditemukan."

                    : "Daftar kategori berhasil diperoleh.",

            data: categories,

            total: categories.length

        });

    } catch (error) {

        return handleCategoryError(

            error,

            res,

            next

        );
    }
}

// ============================================
// LIHAT DETAIL KATEGORI
// GET /api/categories/:id
// ============================================

async function getCategoryById(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const category =
            await categoryService.getCategoryById(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Detail kategori berhasil diperoleh.",

            data: category

        });

    } catch (error) {

        return handleCategoryError(

            error,

            res,

            next

        );
    }
}

// ============================================
// UBAH KATEGORI
// PATCH /api/categories/:id
// ============================================

async function updateCategory(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id,
            name,
            type
        } = req.validatedData;

        const updatedData = {};

        // Mendukung perubahan sebagian data.

        if (name !== undefined) {

            updatedData.name = name;
        }

        if (type !== undefined) {

            updatedData.type = type;
        }

        const category =
            await categoryService.updateCategory(

                userId,

                id,

                updatedData

            );

        return res.status(200).json({

            success: true,

            message:
                "Kategori berhasil diperbarui.",

            data: category

        });

    } catch (error) {

        return handleCategoryError(

            error,

            res,

            next

        );
    }
}

// ============================================
// HAPUS KATEGORI
// DELETE /api/categories/:id
// ============================================

async function deleteCategory(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const deletedCategory =
            await categoryService.deleteCategory(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Kategori berhasil dihapus.",

            data: deletedCategory

        });

    } catch (error) {

        return handleCategoryError(

            error,

            res,

            next

        );
    }
}

// ============================================
// EXPORT CATEGORY CONTROLLER
// ============================================

module.exports = {

    createCategory,

    getCategories,

    getCategoryById,

    updateCategory,

    deleteCategory

};
